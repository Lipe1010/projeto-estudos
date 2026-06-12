// 1. Alternar entre temas (Padrão, Matrix, Barbie)
function changeTheme(themeName) {
    document.body.className = themeName;
}

// 2. Alternar entre os formulários de Login e Cadastro na tela
function toggleForm() {
    const loginBox = document.querySelector('.login');
    const registerBox = document.querySelector('.register');

    if (loginBox && registerBox) {
        if (loginBox.style.display === 'none') {
            loginBox.style.display = 'block';
            registerBox.style.display = 'none';
        } else {
            loginBox.style.display = 'none';
            registerBox.style.display = 'block';
        }
    }
}

// 3. Envio do formulário de Cadastro
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const nome = document.getElementById('reg-nome').value;
        const email = document.getElementById('reg-email').value;
        const senha = document.getElementById('reg-senha').value;

        try {
            const resposta = await fetch('https://projeto-estudos.onrender.com/api/cadastro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, email, senha })
            });

            const resultado = await resposta.json();
            alert(resultado.message);
            
            if (resultado.success) {
                e.target.reset();
                toggleForm();
            }
        } catch (erro) {
            alert("Erro ao conectar com o servidor. O app.py está rodando na porta 5001?");
        }
    });
}

// 4. Envio do formulário de Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const senha = document.getElementById('login-senha').value;

        try {
            const resposta = await fetch('https://projeto-estudos.onrender.com/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, senha })
            });

            const resultado = await resposta.json();
            
            if (resultado.success) {
                sessionStorage.setItem('user_id', resultado.user_id);
                window.location.href = 'home.html'; 
            } else {
                alert(resultado.message || "E-mail ou senha incorretos!");
            }

        } catch (erro) {
            alert("Erro ao conectar com o servidor. O app.py está rodando na porta 5001?");
        }
    });
}
// Função para quando o usuário cansar do plano atual e quiser criar um do zero
function forcarNovoQuiz() {
    if (confirm("Deseja mesmo descartar este plano e responder o quiz novamente?")) {
        document.getElementById('result-section').style.display = 'none';
        document.getElementById('form-section').style.display = 'block';
        const form = document.getElementById('quizForm');
        if (form) form.reset();
    }
}