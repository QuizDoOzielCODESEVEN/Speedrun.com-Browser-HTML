let searchMode = 'games'; // or 'users'

document.getElementById('search-games').addEventListener('click', () => {
    searchMode = 'games';
    document.getElementById('search-input').placeholder = 'Enter game name';
});

document.getElementById('search-users').addEventListener('click', () => {
    searchMode = 'users';
    document.getElementById('search-input').placeholder = 'Enter user name';
});

document.getElementById('search-btn').addEventListener('click', async () => {
    const query = document.getElementById('search-input').value.trim();
    if (!query) return;

    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = '<p>Loading...</p>';

    try {
        let url;
        if (searchMode === 'games') {
            url = `https://www.speedrun.com/api/v1/games?name=${encodeURIComponent(query)}`;
        } else {
            url = `https://www.speedrun.com/api/v1/users?name=${encodeURIComponent(query)}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        resultsDiv.innerHTML = '';

        if (data.data && data.data.length > 0) {
            data.data.forEach(item => {
                const div = document.createElement('div');
                div.className = 'result-item';

                if (searchMode === 'games') {
                    const img = item.assets?.['cover-large']?.uri || '';
                    div.innerHTML = `
                        <h3>${item.names.international}</h3>
                        ${img ? `<img src="${img}" alt="${item.names.international}">` : ''}
                        <p>Released: ${item.released || 'Unknown'}</p>
                    `;
                    div.addEventListener('click', () => showGameDetails(item.id, item.names.international));
                } else {
                    const img = item.assets?.image?.uri || '';
                    div.innerHTML = `
                        <h3>${item.names.international}</h3>
                        ${img ? `<img src="${img}" alt="${item.names.international}">` : ''}
                        <p>Signup: ${item.signup || 'Unknown'}</p>
                    `;
                    div.addEventListener('click', () => showUserDetails(item.id, item.names.international));
                }

                resultsDiv.appendChild(div);
            });
        } else {
            resultsDiv.innerHTML = '<p>No results found.</p>';
        }
    } catch (error) {
        resultsDiv.innerHTML = '<p>Error fetching data.</p>';
        console.error(error);
    }
});

document.getElementById('back-btn').addEventListener('click', () => {
    document.getElementById('details').style.display = 'none';
    document.getElementById('results').style.display = 'flex';
    document.getElementById('search-section').style.display = 'block';
});

async function showGameDetails(gameId, gameName) {
    const detailsDiv = document.getElementById('details');
    const detailsTitle = document.getElementById('details-title');
    const detailsContent = document.getElementById('details-content');

    detailsTitle.textContent = gameName;
    detailsContent.innerHTML = '<p>Loading details...</p>';
    detailsDiv.style.display = 'block';
    document.getElementById('results').style.display = 'none';
    document.getElementById('search-section').style.display = 'none';

    try {
        // Fetch game details
        const gameResponse = await fetch(`https://www.speedrun.com/api/v1/games/${gameId}`);
        const gameData = await gameResponse.json();
        const game = gameData.data;

        // Fetch categories
        const catResponse = await fetch(`https://www.speedrun.com/api/v1/games/${gameId}/categories`);
        const catData = await catResponse.json();
        const categories = catData.data.filter(cat => cat.type === 'per-game');

        if (categories.length === 0) {
            detailsContent.innerHTML = '<p>No categories found.</p>';
            return;
        }

        const mainCategory = categories[0];

        // Fetch leaderboard
        const lbResponse = await fetch(`https://www.speedrun.com/api/v1/leaderboards/${gameId}/category/${mainCategory.id}`);
        const lbData = await lbResponse.json();
        const runs = lbData.data.runs;

        let content = `<h3>${game.names.international}</h3>`;
        content += `<p>${game.description || 'No description available.'}</p>`;
        content += `<h4>Top Runs (${mainCategory.name})</h4>`;
        content += '<ol>';

        runs.slice(0, 10).forEach(run => {
            const time = run.run.times.primary;
            const user = run.run.players[0]?.name || 'Unknown';
            content += `<li>${user} - ${formatTime(time)}</li>`;
        });

        content += '</ol>';
        detailsContent.innerHTML = content;
    } catch (error) {
        detailsContent.innerHTML = '<p>Error loading details.</p>';
        console.error(error);
    }
}

function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);

    let timeStr = '';
    if (h > 0) timeStr += `${h}:`;
    timeStr += `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
    return timeStr;
}

async function showUserDetails(userId, userName) {
    const detailsDiv = document.getElementById('details');
    const detailsTitle = document.getElementById('details-title');
    const detailsContent = document.getElementById('details-content');

    detailsTitle.textContent = userName;
    detailsContent.innerHTML = '<p>Loading details...</p>';
    detailsDiv.style.display = 'block';
    document.getElementById('results').style.display = 'none';
    document.getElementById('search-section').style.display = 'none';

    try {
        // Fetch user details
        const userResponse = await fetch(`https://www.speedrun.com/api/v1/users/${userId}`);
        const userData = await userResponse.json();
        const user = userData.data;

        // Fetch personal bests
        const pbResponse = await fetch(`https://www.speedrun.com/api/v1/users/${userId}/personal-bests`);
        const pbData = await pbResponse.json();
        const pbs = pbData.data;

        let content = `<h3>${user.names.international}</h3>`;
        content += `<p>Location: ${user.location?.country?.names?.international || 'Unknown'}</p>`;
        content += `<p>Signup: ${user.signup || 'Unknown'}</p>`;
        content += `<h4>Personal Bests</h4>`;
        content += '<ul>';

        pbs.forEach(pb => {
            const game = pb.run.game;
            const category = pb.run.category;
            const time = pb.run.times.primary;
            const place = pb.place;
            content += `<li>${game} (${category}) - ${formatTime(time)} (Place: ${place})</li>`;
        });

        content += '</ul>';
        detailsContent.innerHTML = content;
    } catch (error) {
        detailsContent.innerHTML = '<p>Error loading details.</p>';
        console.error(error);
    }
}