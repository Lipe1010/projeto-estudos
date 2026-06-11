// Manter o sistema de temas
function changeTheme(themeName) {
    document.body.className = themeName;
}

// Mapeamento dinâmico: Quais assuntos pertencem a quais matérias?
const mapaAssuntos = {
    "Matemática": ["Geometria", "Álgebra", "Frações", "Trigonometria"],
    "Português": ["Redação", "Gramática", "Literatura"],
    "História": ["Brasil Império", "Guerra Fria", "Revolução Industrial"]
};

// Nosso "Banco de Dados" temporário de dicas
const bancoDeDicas = [
    { materia: "Matemática", assunto: "Geometria", titulo: "Área do Triângulo", texto: "A fórmula base é (Base x Altura) / 2. Lembre-se que em triângulos retângulos, os catetos são a base e a altura!" },
    { materia: "Português", assunto: "Redação", titulo: "Conectivos de Conclusão", texto: "Sempre termine sua redação com conectivos fortes: 'Portanto', 'Logo', 'Sendo assim', ou 'Dessa forma'." },
    { materia: "História", assunto: "Guerra Fria", titulo: "O Muro de Berlim", texto: "Foi construído em 1961 e sua queda em 1989 marcou o início do fim da Guerra Fria e a reunificação da Alemanha." },
    { materia: "Matemática", assunto: "Frações", titulo: "Soma de Frações", texto: "Se os denominadores (números de baixo) forem diferentes, você precisa fazer o MMC antes de somar!" },
    { materia: "Português", assunto: "Gramática", titulo: "Crase: A Dica de Ouro", texto: "Substitua a palavra feminina por uma masculina. Se virar 'ao', a crase na palavra feminina é obrigatória! (Ex: Fui ao mercado -> Fui à farmácia)." },
    { materia: "História", assunto: "Brasil Império", titulo: "Golpe da Maioridade", texto: "Ocorreu em 1840, antecipando a maioridade de D. Pedro II (que tinha 14 anos) para estabilizar o país durante o Período Regencial." }
];

// Elementos do DOM
const filterMateria = document.getElementById('filter-materia');
const filterAssunto = document.getElementById('filter-assunto');
const tipsGrid = document.getElementById('tips-grid');

// Função para atualizar o dropdown de assuntos baseado na matéria escolhida
function atualizarDropdownAssuntos() {
    const materiaEscolhida = filterMateria.value;
    
    // Limpar o dropdown de assuntos
    filterAssunto.innerHTML = '<option value="Todos">Todos os Assuntos</option>';

    if (materiaEscolhida !== "Todas") {
        const assuntos = mapaAssuntos[materiaEscolhida];
        assuntos.forEach(assunto => {
            const option = document.createElement('option');
            option.value = assunto;
            option.textContent = assunto;
            filterAssunto.appendChild(option);
        });
    }
}

// Função principal que renderiza os cards
function renderizarCards() {
    const materiaEscolhida = filterMateria.value;
    const assuntoEscolhido = filterAssunto.value;

    // Limpar o grid
    tipsGrid.innerHTML = '';

    // Filtrar os dados
    const dicasFiltradas = bancoDeDicas.filter(dica => {
        const passaMateria = materiaEscolhida === "Todas" || dica.materia === materiaEscolhida;
        const passaAssunto = assuntoEscolhido === "Todos" || dica.assunto === assuntoEscolhido;
        return passaMateria && passaAssunto;
    });

    // Se não tiver dica, mostra mensagem amigável
    if (dicasFiltradas.length === 0) {
        tipsGrid.innerHTML = '<p style="text-align: center; grid-column: 1 / -1;">Nenhuma dica encontrada para este filtro! 🕵️‍♂️</p>';
        return;
    }

    // Criar os HTML dos cards
    dicasFiltradas.forEach(dica => {
        const cardHTML = `
            <div class="tip-card">
                <div class="card-badges">
                    <span class="badge">${dica.materia}</span>
                    <span class="badge badge-assunto">${dica.assunto}</span>
                </div>
                <h3>${dica.titulo}</h3>
                <p>${dica.texto}</p>
            </div>
        `;
        tipsGrid.innerHTML += cardHTML;
    });
}

// Listeners: Ficar de olho quando o usuário mudar os filtros
filterMateria.addEventListener('change', () => {
    atualizarDropdownAssuntos(); // Muda as opções do assunto
    renderizarCards(); // Atualiza a tela
});

filterAssunto.addEventListener('change', renderizarCards);

// Inicialização da página
renderizarCards();