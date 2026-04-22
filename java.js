const API_KEY = '1cf50e6248dc270629e802686245c2c8';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/original';

const requests = {
    fetchTrending: `${BASE_URL}/trending/all/week?api_key=${API_KEY}&language=ar`,
    fetchNetflixOriginals: `${BASE_URL}/discover/tv?api_key=${API_KEY}&with_networks=213&language=ar`,
    fetchActionMovies: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=28&language=ar`,
};

// المتغيرات لصفحة المشاهدة
const homePage = document.getElementById('home-page');
const watchPage = document.getElementById('watch-page');
const videoPlayer = document.getElementById('video-player');
const tvControls = document.getElementById('tv-controls');
const seasonSelector = document.getElementById('season-selector');
const episodesList = document.getElementById('episodes-list');
const watchTitle = document.getElementById('watch-title');
const watchDesc = document.getElementById('watch-desc');

let currentTvId = null;

window.addEventListener("scroll", () => {
    const nav = document.getElementById("navbar");
    if (window.scrollY > 100) nav.classList.add("black");
    else nav.classList.remove("black");
});

async function loadBanner() {
    const res = await fetch(requests.fetchNetflixOriginals);
    const data = await res.json();
    const movie = data.results[Math.floor(Math.random() * data.results.length)];
    
    document.getElementById('banner').style.backgroundImage = `url("${IMG_URL}${movie.backdrop_path}")`;
    document.getElementById('banner-title').innerText = movie.name || movie.title;
    document.getElementById('banner-desc').innerText = movie.overview;
    
    document.querySelector('.play-btn').onclick = () => openWatchPage(movie.id, 'tv', movie.name, movie.overview);
}

async function createRow(title, fetchUrl, isLarge = false, type = 'movie') {
    const row = document.createElement('div');
    row.classList.add('row');
    row.innerHTML = `<h2>${title}</h2>`;
    const rowPosters = document.createElement('div');
    rowPosters.classList.add('row_posters');

    const res = await fetch(fetchUrl);
    const data = await res.json();

    data.results.forEach(item => {
        if (!item.poster_path) return;
        const img = document.createElement('img');
        img.classList.add('row_poster');
        img.src = isLarge ? `${IMG_URL}${item.poster_path}` : `${IMG_URL}${item.backdrop_path}`;
        
        img.addEventListener('click', () => {
            const mediaType = item.media_type || type;
            openWatchPage(item.id, mediaType, item.title || item.name, item.overview);
        });
        rowPosters.appendChild(img);
    });
    row.appendChild(rowPosters);
    document.getElementById('rows-container').appendChild(row);
}

// === نظام المشاهدة المتطور ===
async function openWatchPage(id, type, title, overview) {
    // إخفاء الرئيسية وإظهار صفحة المشاهدة
    homePage.classList.add('hidden');
    watchPage.classList.remove('hidden');
    window.scrollTo(0,0);

    watchTitle.innerText = title;
    watchDesc.innerText = overview || "لا توجد قصة متاحة باللغة العربية.";

    if (type === 'movie') {
        tvControls.classList.add('hidden');
        videoPlayer.src = `https://vidsrc.to/embed/movie/${id}`;
    } else {
        tvControls.classList.remove('hidden');
        currentTvId = id;
        videoPlayer.src = `https://vidsrc.to/embed/tv/${id}/1/1`; // تشغيل الموسم 1 الحلقة 1 كبداية
        await loadSeasons(id);
    }
}

// جلب المواسم للمسلسل
async function loadSeasons(tvId) {
    const res = await fetch(`${BASE_URL}/tv/${tvId}?api_key=${API_KEY}&language=ar`);
    const data = await res.json();
    
    seasonSelector.innerHTML = '';
    data.seasons.forEach(season => {
        if (season.season_number > 0) { // تجاهل الحلقات الخاصة (الموسم 0)
            const option = document.createElement('option');
            option.value = season.season_number;
            option.innerText = `الموسم ${season.season_number}`;
            seasonSelector.appendChild(option);
        }
    });

    // عند تغيير الموسم، جلب حلقاته
    seasonSelector.onchange = (e) => loadEpisodes(tvId, e.target.value);
    
    // تحميل حلقات الموسم الأول افتراضياً
    if(data.seasons.length > 0) loadEpisodes(tvId, 1);
}

// جلب الحلقات للموسم المختار
async function loadEpisodes(tvId, seasonNumber) {
    const res = await fetch(`${BASE_URL}/tv/${tvId}/season/${seasonNumber}?api_key=${API_KEY}&language=ar`);
    const data = await res.json();
    
    episodesList.innerHTML = '';
    data.episodes.forEach(episode => {
        const btn = document.createElement('button');
        btn.classList.add('episode-btn');
        btn.innerText = `حلقة ${episode.episode_number}`;
        
        btn.onclick = () => {
            // تفعيل لون الزر المختار
            document.querySelectorAll('.episode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // تغيير رابط الفيديو
            videoPlayer.src = `https://vidsrc.to/embed/tv/${tvId}/${seasonNumber}/${episode.episode_number}`;
        };
        episodesList.appendChild(btn);
    });
}

// زر العودة
document.getElementById('back-btn').addEventListener('click', () => {
    watchPage.classList.add('hidden');
    homePage.classList.remove('hidden');
    videoPlayer.src = ''; // إيقاف الفيديو
});

// تشغيل الموقع
loadBanner();
createRow("حصرياً على M.D", requests.fetchNetflixOriginals, true, 'tv');
createRow("أفلام الأكشن", requests.fetchActionMovies, false, 'movie');
createRow("التريند اليوم", requests.fetchTrending, false);