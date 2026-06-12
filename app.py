import os
import psycopg2
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS

from werkzeug.security import generate_password_hash, check_password_hash
import json

app = Flask(__name__)

load_dotenv()
# Configuração do CORS para evitar bloqueios em requisições com JSON
CORS(app, resources={r"/api/*": {"origins": "*"}}, handle_signals=True)

# URL Única de conexão direta recomendada pela Neon (Resolve o problema de port: None e SSL)
DATABASE_URL = "postgresql://neondb_owner:npg_2z8FMOGwIAdu@ep-red-wildflower-aqk49lkw-pooler.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require"

# 1. Apague a linha DATABASE_URL antiga e coloque essa função atualizada no lugar:
# def conectar_banco():
#     return psycopg.connect(
#         host="ep-red-wildflower-aqk49lkw-pooler.c-8.us-east-1.aws.neon.tech",
#         port=5432,                          # Força a porta explicitamente para não virar 'None'
#         user="neondb_owner",
#         password="npg_2z8FMOGwIAdu",
#         dbname="neondb",
#         sslmode="require",                  # Exigido pela Neon para aceitar a conexão
#         autocommit=True
#     )


def conectar_banco():
    try:
        if os.getenv("PGHOST") == "localhost":
            return psycopg2.connect(
                host=os.getenv("PGHOST"),
                database=os.getenv("PGDATABASE"),
                user=os.getenv("PGUSER"),
                password=os.getenv("PGPASSWORD"),
                sslmode="disable",
                channel_binding="disable"
            )
        else:
            return psycopg2.connect(
                host=os.getenv("PGHOST"),
                database=os.getenv("PGDATABASE"),
                user=os.getenv("PGUSER"),
                password=os.getenv("PGPASSWORD"),
                sslmode=os.getenv("PGSSLMODE"),
                channel_binding=os.getenv("PGCHANNELBINDING")
            )
    except Exception as ex:
        print(f'Erro ao conectar no banco de dados: {ex}')
        return None

# ==========================================
# ROTA DE CADASTRO
# ==========================================
@app.route('/api/cadastro', methods=['POST'])
def register():
    try:
        data = request.json
        if not data:
            return jsonify({'success': False, 'message': 'Dados não recebidos!'}), 400

        email = data.get('email')
        password = data.get('password') or data.get('senha')
        nome = data.get('nome') or ''

        if not email or not password:
            return jsonify({'success': False, 'message': 'Preencha todos os campos!'}), 400

        # Criptografa a senha antes de salvar
        password_hash = generate_password_hash(password)

        conn = conectar_banco()
        cursor = conn.cursor()

        # Verifica se o e-mail já existe no banco (ignorando maiúsculas/minúsculas)
        cursor.execute("SELECT id FROM usuarios WHERE LOWER(email) = LOWER(%s)", (email.strip(),))
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({'success': False, 'message': 'Este e-mail já está cadastrado!'}), 400

        # Grava o novo usuário na tabela
        cursor.execute(
            "INSERT INTO usuarios (nome, email, senha_hash) VALUES (%s, %s, %s)",
            (nome, email.strip(), password_hash)
        )
        
        cursor.close()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Usuário cadastrado com sucesso!'}), 201

    except Exception as e:
        print(f"Erro crítico no cadastro: {e}")
        return jsonify({'success': False, 'message': f'Erro interno no banco: {str(e)}'}), 500


# ==========================================
# ROTA DE LOGIN
# ==========================================
@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.json
        email = data.get('email')
        password = data.get('password') or data.get('senha')

        if not email or not password:
            return jsonify({'success': False, 'message': 'Preencha todos os campos!'}), 400

        conn = conectar_banco()
        cursor = conn.cursor()

        # Busca o ID e a senha hash usando a conexão direta corrigida
        cursor.execute("SELECT id, senha_hash FROM usuarios WHERE LOWER(email) = LOWER(%s)", (email.strip(),))
        usuario = cursor.fetchone()

        cursor.close()
        conn.close()

        # Valida a senha se o usuário existir
        if usuario:
            user_id = usuario[0]
            hash_do_banco = str(usuario[1]).strip()

            # Compara a senha digitada pelo usuário com o hash do banco
            if check_password_hash(hash_do_banco, str(password)):
                return jsonify({'success': True, 'message': 'Login realizado com sucesso!', 'user_id': user_id}), 200

        # Mensagem genérica por motivos de segurança
        return jsonify({'success': False, 'message': 'E-mail ou senha incorretos!'}), 401

    except Exception as e:
        print(f"Erro crítico no login: {e}")
        return jsonify({'success': False, 'message': f'Erro interno no banco ao logar: {str(e)}'}), 500

@app.route('/api/salvar_plano', methods=['POST', 'OPTIONS'])
def salvar_plano():
    # Trata o Preflight do CORS
    if request.method == 'OPTIONS':
        return '', 200

    try:
        dados = request.get_json()
        user_id = dados.get('user_id')
        plano_texto = dados.get('plano')

        if not user_id or not plano_texto:
            return jsonify({"success": False, "message": "Dados incompletos!"}), 400

        conn = conectar_banco()
        cursor = conn.cursor()
        
        # 1. Tenta atualizar o plano caso ele já exista para esse usuário
        cursor.execute(
            "UPDATE planosestudos SET plano_texto = %s WHERE usuario_id = %s",
            (plano_texto, user_id)
        )
        
        # 2. Se não existia plano (rowcount == 0), insere passando um JSON vazio '{}' para satisfazer o NOT NULL
        if cursor.rowcount == 0:
            json_vazio = json.dumps({}) # Transforma o dicionário em string JSON válida
            
            cursor.execute(
                "INSERT INTO planosestudos (usuario_id, respostas_json, plano_texto) VALUES (%s, %s, %s)",
                (user_id, json_vazio, plano_texto)
            )
        
        cursor.close()
        conn.close()

        return jsonify({"success": True, "message": "Plano de estudos salvo com sucesso na Neon! 🚀"}), 200

    except Exception as e:
        print(f"Erro crítico ao salvar plano: {e}")
        return jsonify({"success": False, "message": f"Erro interno ao salvar no banco: {str(e)}"}), 500

# ==========================================
# ROTA PARA BUSCAR O PLANO SALVO
# ==========================================
@app.route('/api/obter_plano/<int:user_id>', methods=['GET'])
def obter_plano(user_id):
    try:
        conn = conectar_banco()
        cursor = conn.cursor()
        
        # Busca o plano_texto associado ao ID do usuário
        cursor.execute("SELECT plano_texto FROM planosestudos WHERE usuario_id = %s", (user_id,))
        resultado = cursor.fetchone()
        
        cursor.close()
        conn.close()

        if resultado:
            # Se achou, retorna o texto do plano
            return jsonify({"success": True, "plano": resultado[0]}), 200
        else:
            # Se não achou plano nenhum criado ainda
            return jsonify({"success": False, "message": "Nenhum plano cadastrado."}), 404

    except Exception as e:
        print(f"Erro ao buscar plano: {e}")
        return jsonify({"success": False, "message": f"Erro no banco: {str(e)}"}), 500
    
@app.route('/api/dicas', methods=['GET'])
def listar_dicas():
    try:
        conn = conectar_banco()
        cursor = conn.cursor()
        
        # Busca todas as dicas trazendo as colunas corretas da tabela
        # Nota: Ajuste os nomes das colunas (materia, assunto, dica_texto) se forem diferentes na sua Neon
        cursor.execute("SELECT materia, assunto, dica_texto FROM dicas ORDER BY id DESC")
        resultados = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        lista_dicas = []
        for r in resultados:
            lista_dicas.append({
                "materia": r[0],
                "assunto": r[1],
                "texto": r[2]
            })
            
        return jsonify({"success": True, "dicas": lista_dicas}), 200
    except Exception as e:
        print(f"Erro ao listar dicas: {e}")
        return jsonify({"success": False, "message": str(e)}), 500


# 2. Rota para Criar uma nova dica online (POST)
@app.route('/api/dicas', methods=['POST', 'OPTIONS'])
def criar_dica():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        dados = request.get_json()
        materia = dados.get('materia')
        assunto = dados.get('assunto')
        texto = dados.get('texto')
        
        if not materia or not assunto or not texto:
            return jsonify({"success": False, "message": "Campos incompletos!"}), 400
            
        conn = conectar_banco()
        cursor = conn.cursor()
        
        # Insere a dica global no banco para todos verem
        cursor.execute(
            "INSERT INTO dicas (materia, assunto, dica_texto) VALUES (%s, %s, %s)",
            (materia, assunto, texto)
        )
        
        cursor.close()
        conn.close()
        
        return jsonify({"success": True, "message": "Dica compartilhada com a comunidade!"}), 201
    except Exception as e:
        print(f"Erro ao salvar dica: {e}")
        return jsonify({"success": False, "message": str(e)}), 500
    
    
# Rodando o servidor na porta 5001 para evitar conflitos do Windows na porta 5000
if __name__ == '__main__':
    app.run(debug=True, port=5001)