// Função para manter os temas funcionando nesta página também
function changeTheme(themeName) {
    document.body.className = themeName;
}

// Inicializa o formulário do Quiz se ele existir na página
const quizForm = document.getElementById('quizForm');
if (quizForm) {
    quizForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // 1. Esconder form, mostrar loading
        document.getElementById('form-section').style.display = 'none';
        document.getElementById('loading-section').style.display = 'block';

        // 2. Coletar os dados
        const objetivo = document.getElementById('q1').value;
        const horas = document.getElementById('q2').value;
        const turno = document.getElementById('q3').value;
        const dias = document.getElementById('q6').value;
        const exatas = document.getElementById('q8').value;
        const pomodoro = document.getElementById('q10').value;

        // 3. Simular um tempo de processamento (1.5 segundos)
        setTimeout(() => {
            gerarPlano(objetivo, horas, turno, dias, exatas, pomodoro);
        }, 1500);
    });
}

function gerarPlano(objetivo, horas, turno, dias, exatas, pomodoro) {
    let textoPlano = `<h3>Foco Principal: ${objetivo}</h3>`;
    textoPlano += `<p>Você estudará <strong>${dias} dias por semana</strong>, preferencialmente no turno da <strong>${turno}</strong>.</p>`;

    if (pomodoro === 'Sim') {
        textoPlano += `<p>⏱️ <strong>Estratégia de tempo:</strong> Faça blocos de 50 minutos de estudo com 10 minutos de pausa.</p>`;
    } else {
        textoPlano += `<p>⏱️ <strong>Estratégia de tempo:</strong> Estudo contínuo. Lembre-se de beber água a cada 1 hora!</p>`;
    }

    textoPlano += `<h3>Sua Rotina Sugerida (${horas} horas/dia):</h3>`;
    textoPlano += `<ul>`;
    
    if (exatas === 'Ruim') {
        textoPlano += `<li><strong>1ª Hora:</strong> Comece por Matemática/Física (aproveite que a mente está fresca).</li>`;
        textoPlano += `<li><strong>Demais horas:</strong> Intercale com Humanas e faça uma revisão geral.</li>`;
    } else {
        textoPlano += `<li><strong>1ª Hora:</strong> Comece por Redação ou Humanas.</li>`;
        textoPlano += `<li><strong>Demais horas:</strong> Aprofunde-se em Exatas e faça exercícios avançados.</li>`;
    }
    textoPlano += `</ul>`;

    textoPlano += `<br><p><em>Lembre-se: Você pode clicar aqui e apagar ou reescrever qualquer parte deste texto para deixar com a sua cara!</em></p>`;

    // Esconder loading, mostrar resultado
    document.getElementById('loading-section').style.display = 'none';
    
    const generatedPlanDiv = document.getElementById('generated-plan');
    generatedPlanDiv.innerHTML = textoPlano;
    generatedPlanDiv.contentEditable = "true"; // Deixa o usuário editar na tela se quiser
    
    document.getElementById('result-section').style.display = 'block';
}

function resetForm() {
    document.getElementById('result-section').style.display = 'none';
    document.getElementById('form-section').style.display = 'block';
    const form = document.getElementById('quizForm');
    if (form) form.reset();
}

// Evento do Botão Salvar Plano na tabela da Neon
const btnSalvar = document.getElementById('btn-salvar-plano');
if (btnSalvar) {
    btnSalvar.addEventListener('click', async () => {
        const user_id = sessionStorage.getItem('user_id');
        const textoPlano = document.getElementById('generated-plan').innerHTML;

        if (!user_id) {
            alert("Erro: Usuário não identificado. Faça o login novamente.");
            return;
        }

        try {
            const resposta = await fetch('http://127.0.0.1:5001/api/salvar_plano', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user_id, plano: textoPlano })
            });

            const resultado = await resposta.json();
            alert(resultado.message);
        } catch (error) {
            alert("Erro ao conectar com o servidor para salvar o plano.");
        }
    });
}

// Função que roda automaticamente ao carregar a página home.html
document.addEventListener("DOMContentLoaded", async () => {
    const user_id = sessionStorage.getItem('user_id');

    if (!user_id) {
        alert("Sessão expirada. Faça login novamente.");
        window.location.href = 'index.html'; // Altere para sua tela de login se necessário
        return;
    }

    try {
        // Busca o plano do usuário no Back-end
        const resposta = await fetch(`http://127.0.0.1:5001/api/obter_plano/${user_id}`);
        const resultado = await resposta.json();

        if (resultado.success && resultado.plano) {
            // Esconde o formulário do quiz inicial
            document.getElementById('form-section').style.display = 'none';

            // Seleciona a div de resultado
            const generatedPlanDiv = document.getElementById('generated-plan');
            
            // Joga o plano do banco de dados na tela
            generatedPlanDiv.innerHTML = resultado.plano;
            
            // ATIVA A EDIÇÃO: Deixa o usuário alterar o texto que veio do banco!
            generatedPlanDiv.contentEditable = "true"; 

            // Exibe a seção de resultados com o plano carregado e o botão de salvar ativo
            document.getElementById('result-section').style.display = 'block';
        }
    } catch (erro) {
        console.log("Usuário ainda não possui nenhum plano salvo no banco.");
    }
});