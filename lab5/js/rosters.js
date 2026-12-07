class RostersLoader {
    constructor() {
        this.apiUrl = 'http://localhost:3000/rosters';
        this.updateInterval = 5 * 60 * 1000;
        this.timerId = null;

        this.loader = document.getElementById('rosters-loader');
        this.errorBox = document.getElementById('rosters-error');
        this.table = document.getElementById('rosters-table');
        this.tbody = document.getElementById('rosters-body');
        this.countEl = document.getElementById('rosters-count');
        this.lastUpdateEl = document.getElementById('last-update');
    }

    async fetchData() {
        this.showLoader(true);
        this.errorBox.style.display = 'none';
        this.table.style.display = 'none';

        try {
            const response = await fetch(this.apiUrl);

            if (!response.ok) {
                throw new Error(`HTTP ошибка: ${response.status} ${response.statusText}`);
            }

            const json = await response.json();
            // mock-json-server оборачивает ответ в объект { "data": [...] }
            const data = Array.isArray(json) ? json : json.data;

            if (!Array.isArray(data)) {
                throw new Error('Неверный формат данных от сервера');
            }

            this.renderTable(data);
            this.updateMeta(data.length);
            console.log(`Данные ростеров обновлены: ${new Date().toLocaleTimeString()}`);
        } catch (error) {
            console.error('Ошибка загрузки:', error);
            this.showError(`Не удалось загрузить данные: ${error.message}`);
        } finally {
            this.showLoader(false);
        }
    }

    renderTable(data) {
        this.tbody.innerHTML = '';

        if (data.length === 0) {
            this.tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Нет данных</td></tr>';
        } else {
            data.forEach(roster => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td class="text-left">${this.escapeHtml(roster.name)}</td>
                    <td class="text-center">${roster.points}</td>
                    <td class="text-center"><span class="badge badge--${roster.access.toLowerCase()}">${roster.access}</span></td>
                    <td class="text-right">${roster.date}</td>
                `;
                this.tbody.appendChild(row);
            });
        }

        this.table.style.display = 'table';
    }

    updateMeta(count) {
        this.countEl.textContent = count;
        this.lastUpdateEl.textContent = `Обновлено: ${new Date().toLocaleTimeString()}`;
    }

    showLoader(show) {
        this.loader.style.display = show ? 'block' : 'none';
    }

    showError(message) {
        this.errorBox.textContent = message;
        this.errorBox.style.display = 'block';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    startPeriodicUpdates() {
        this.fetchData();
        this.timerId = setInterval(() => this.fetchData(), this.updateInterval);
        console.log(`Периодическое обновление запущено (каждые ${this.updateInterval / 60000} мин)`);
    }

    stopPeriodicUpdates() {
        if (this.timerId) {
            clearInterval(this.timerId);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const rostersTable = document.getElementById('rosters-table');
    if (rostersTable) {
        const loader = new RostersLoader();
        loader.startPeriodicUpdates();
        window.addEventListener('beforeunload', () => loader.stopPeriodicUpdates());
    }
});