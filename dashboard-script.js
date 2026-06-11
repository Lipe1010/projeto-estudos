function changeTheme(themeName) {
    document.body.className = themeName;
    // Forçar atualização do gráfico para reajustar cores se necessário
    if(window.meuGrafico) renderizarGrafico();
}

// Configuração de texto global do Chart.js para ficar branco e combinar com o tema escuro/transparente
Chart.defaults.color = 'rgba(255, 255, 255, 0.8)';
Chart.defaults.font.family = 'Segoe UI, sans-serif';

document.addEventListener("DOMContentLoaded", () => {
    // 1. Puxar tarefas salvas do Calendário
    let tarefasDoCalendario = JSON.parse(localStorage.getItem('study_tasks')) || {};
    
    // Contabilizar métricas
    let totalTarefas = 0;
    let materiasContagem = {};

    Object.keys(tarefasDoCalendario).forEach(data => {
        tarefasDoCalendario[data].forEach(tarefa => {
            totalTarefas++;
            let mat = tarefa.materia || "Outros";
            materiasContagem[mat] = (materiasContagem[mat] || 0) + 1;
        });
    });

    // 2. Sistema de Gamificação (Cálculo de Pontos e XP)
    // Cada tarefa criada dá 25 de XP
    let totalXP = totalTarefas * 25; 
    let xpPorNivel = 100;
    let level = Math.floor(totalXP / xpPorNivel) + 1;
    let xpRestante = totalXP % xpPorNivel;

    // Atualizar elementos na tela
    document.getElementById('stat-total-tasks').textContent = totalTarefas;
    document.getElementById('stat-total-points').textContent = totalXP + " pts";
    document.getElementById('user-level').textContent = level;
    document.getElementById('current-xp').textContent = xpRestante;
    document.getElementById('xp-fill').style.width = `${(xpRestante / xpPorNivel) * 100}%`;

    // 3. Desbloquear Medalhas baseado no progresso
    document.getElementById('badge-welcome').className = "badge-card unlocked"; // Conta criada
    if (totalTarefas >= 3) {
        document.getElementById('badge-starter').className = "badge-card unlocked";
    }
    if (totalTarefas >= 10) {
        document.getElementById('badge-master').className = "badge-card unlocked";
    }

    // 4. Montar dados para o Gráfico
    let labelsMaterias = Object.keys(materiasContagem);
    let dadosValores = Object.values(materiasContagem);

    // Se o usuário não tiver tarefas, colocar dados demonstrativos para a tela não ficar vazia
    if (labelsMaterias.length === 0) {
        labelsMaterias = ["Ex: Matemática", "Ex: Português", "Ex: História"];
        dadosValores = [0, 0, 0];
    }

    // 5. Renderizar o Gráfico usando Chart.js
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    // Deletar gráfico antigo caso ele exista para evitar bugs de hover
    if(window.meuGrafico) { window.meuGrafico.destroy(); }

    window.meuGrafico = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labelsMaterias,
            datasets: [{
                label: 'Quantidade de Tarefas',
                data: dadosValores,
                backgroundColor: 'rgba(255, 126, 179, 0.4)', // Fundo translúcido
                borderColor: 'rgba(255, 126, 179, 1)',      // Borda acentuada
                borderWidth: 2,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { stepSize: 1 }
                },
                x: {
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false } // Oculta a legenda superior extra
            }
        }
    });
});