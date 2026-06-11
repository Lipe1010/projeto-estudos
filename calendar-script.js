function changeTheme(themeName) { document.body.className = themeName; }

const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

let dataAtual = new Date();
let mesAtual = dataAtual.getMonth();
let anoAtual = dataAtual.getFullYear();
let dataSelecionadaStr = formatarDataChave(dataAtual);

// Banco local temporário salvo no navegador
let tarefas = JSON.parse(localStorage.getItem('study_tasks')) || {};

// Capturar Elementos
const monthYearDisplay = document.getElementById('month-year-display');
const calendarDays = document.getElementById('calendar-days');
const taskDateInput = document.getElementById('task-date');
const selectedDayTitle = document.getElementById('selected-day-title');
const tasksList = document.getElementById('tasks-list');

function formatarDataChave(date) {
    let d = date.getDate().toString().padStart(2, '0');
    let m = (date.getMonth() + 1).toString().padStart(2, '0');
    return `${date.getFullYear()}-${m}-${d}`;
}

function renderizarCalendario() {
    calendarDays.innerHTML = '';
    monthYearDisplay.textContent = `${meses[mesAtual]} ${anoAtual}`;

    // Descobrir o primeiro dia da semana do mês e total de dias
    let primeiroDiaMes = new Date(anoAtual, mesAtual, 1).getDay();
    let totalDiasMes = new Date(anoAtual, mesAtual + 1, 0).getDate();

    // Adicionar espaços vazios para alinhar o dia da semana correto
    for (let i = 0; i < primeiroDiaMes; i++) {
        calendarDays.innerHTML += `<div class="calendar-day empty"></div>`;
    }

    // Gerar os dias reais do mês
    for (let dia = 1; dia <= totalDiasMes; dia++) {
        let m = (mesAtual + 1).toString().padStart(2, '0');
        let d = dia.toString().padStart(2, '0');
        let dataChave = `${anoAtual}-${m}-${d}`;

        let isActive = dataChave === dataSelecionadaStr ? 'active' : '';
        let divDia = document.createElement('div');
        divDia.className = `calendar-day ${isActive}`;
        divDia.textContent = dia;

        // Desenhar bolinhas se existirem tarefas neste dia
        if (tarefas[dataChave] && tarefas[dataChave].length > 0) {
            let dotsContainer = document.createElement('div');
            dotsContainer.className = 'day-dots';
            tarefas[dataChave].forEach(t => {
                let dot = document.createElement('span');
                dot.className = 'dot';
                dot.style.backgroundColor = t.cor;
                dotsContainer.appendChild(dot);
            });
            divDia.appendChild(dotsContainer);
        }

        // Evento de clique para selecionar o dia
        divDia.addEventListener('click', () => {
            document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('active'));
            divDia.classList.add('active');
            dataSelecionadaStr = dataChave;
            taskDateInput.value = dataChave;
            mostrarTarefasDoDia();
        });

        calendarDays.appendChild(divDia);
    }
}

function mostrarTarefasDoDia() {
    let partes = dataSelecionadaStr.split('-');
    selectedDayTitle.textContent = `Tarefas de ${partes[2]}/${partes[1]}`;
    tasksList.innerHTML = '';

    let listaDoDia = tarefas[dataSelecionadaStr] || [];

    if (listaDoDia.length === 0) {
        tasksList.innerHTML = '<p style="font-size:0.85em; opacity:0.6;">Nenhuma tarefa cadastrada para hoje.</p>';
        return;
    }

    listaDoDia.forEach(t => {
        tasksList.innerHTML += `
            <div class="task-item" style="--dot-color: ${t.cor}">
                <h4>[${t.materia}]</h4>
                <p>${t.desc}</p>
            </div>
        `;
    });
}

// Evento de Navegação dos Meses
document.getElementById('prev-month').addEventListener('click', () => {
    mesAtual--;
    if (mesAtual < 0) { mesAtual = 11; anoAtual--; }
    renderizarCalendario();
});

document.getElementById('next-month').addEventListener('click', () => {
    mesAtual++;
    if (mesAtual > 11) { mesAtual = 0; anoAtual++; }
    renderizarCalendario();
});

// Evento de salvar Formulário
document.getElementById('task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    let materia = document.getElementById('task-materia').value;
    let dataForm = document.getElementById('task-date').value;
    let desc = document.getElementById('task-desc').value;
    let cor = document.querySelector('input[name="tag-color"]:checked').value;

    if (!tarefas[dataForm]) tarefas[dataForm] = [];

    tarefas[dataForm].push({ materia, desc, cor });
    localStorage.setItem('study_tasks', JSON.stringify(tarefas));

    document.getElementById('task-form').reset();
    dataSelecionadaStr = dataForm;
    
    // Atualizar calendário e a lista
    renderizarCalendario();
    mostrarTarefasDoDia();
});

// Inicialização da página
taskDateInput.value = dataSelecionadaStr;
renderizarCalendario();
mostrarTarefasDoDia();