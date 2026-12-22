const lightbox = document.getElementById('lightbox');
const lightboxStage = document.getElementById('lightbox-stage');
const closeBtn = document.getElementById('lightbox-close');
const cards = document.querySelectorAll('.project-card:not(.project-card-link)');

let currentGroupState = null;

function createImagePanel(src, labelText, onClickZoom) {
    const panel = document.createElement('div');
    panel.className = 'lightbox-panel';

    if (labelText) {
        const label = document.createElement('span');
        label.className = 'lightbox-panel-label';
        label.textContent = labelText;
        panel.appendChild(label);
    }

    const img = document.createElement('img');
    img.src = src;
    img.alt = labelText || '';
    img.className = 'lightbox-content';
    panel.appendChild(img);

    if (onClickZoom) {
        const hint = document.createElement('span');
        hint.className = 'lightbox-hint';
        hint.textContent = 'Click to view full size';
        panel.appendChild(hint);
        panel.addEventListener('click', (event) => {
            event.stopPropagation();
            onClickZoom();
        });
    }

    return panel;
}

function createVideoPanel(src, labelText, autoplay) {
    const panel = document.createElement('div');
    panel.className = 'lightbox-panel';

    if (labelText) {
        const label = document.createElement('span');
        label.className = 'lightbox-panel-label';
        label.textContent = labelText;
        panel.appendChild(label);
    }

    const video = document.createElement('video');
    video.src = src;
    video.className = 'lightbox-content';
    video.controls = true;
    video.loop = true;
    video.playsinline = true;
    if (autoplay) {
        video.autoplay = true;
    }
    panel.appendChild(video);

    return panel;
}

function renderSingleFromGroup(src, labelText) {
    lightboxStage.innerHTML = '';
    lightboxStage.classList.remove('group-stage');

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'lightbox-back-btn';
    backBtn.textContent = '← Back to Group';
    backBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (currentGroupState) {
            renderGroup(currentGroupState.images, currentGroupState.labels);
        }
    });

    const wrapper = document.createElement('div');
    wrapper.className = 'lightbox-panel';
    wrapper.appendChild(backBtn);

    if (labelText) {
        const label = document.createElement('span');
        label.className = 'lightbox-panel-label';
        label.textContent = labelText;
        wrapper.appendChild(label);
    }

    const img = document.createElement('img');
    img.src = src;
    img.alt = labelText || '';
    img.className = 'lightbox-content';
    wrapper.appendChild(img);

    lightboxStage.appendChild(wrapper);
}

function renderGroup(images, labels) {
    lightboxStage.innerHTML = '';
    lightboxStage.classList.add('group-stage');

    images.forEach((src, i) => {
        const label = labels[i] || '';
        lightboxStage.appendChild(
            createImagePanel(src, label, () => renderSingleFromGroup(src, label))
        );
    });
}

cards.forEach((card, index) => {
    card.addEventListener('click', () => {
        const type = card.dataset.type;
        const imageSrc = card.dataset.image;
        const videoSrc = card.dataset.video;
        const labelText = card.dataset.label || '';

        lightboxStage.innerHTML = '';
        lightboxStage.classList.remove('group-stage');
        currentGroupState = null;

        const angle = 20 + index * 14;
        lightbox.style.background = `radial-gradient(circle at ${angle}% 30%, rgba(84, 24, 108, 0.94), rgba(10, 7, 14, 0.97) 58%, rgba(86, 14, 38, 0.95))`;
        document.body.classList.add('viewing-media');

        if (type === 'pair') {
            lightboxStage.appendChild(createImagePanel(imageSrc, 'Still Frame'));
            lightboxStage.appendChild(createVideoPanel(videoSrc, 'Animated (MovingRain.mp4)', true));
        } else if (type === 'video') {
            lightboxStage.appendChild(createVideoPanel(videoSrc, labelText, true));
        } else if (type === 'group') {
            const images = (card.dataset.images || '').split('|').filter(Boolean);
            const labels = (card.dataset.labels || '').split('|');
            currentGroupState = { images, labels };
            renderGroup(images, labels);
        } else {
            lightboxStage.appendChild(createImagePanel(imageSrc, labelText));
        }

        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
    });
});

function closeLightbox() {
    const videos = lightboxStage.querySelectorAll('video');
    videos.forEach((video) => {
        video.pause();
        video.removeAttribute('src');
        video.load();
    });

    lightboxStage.innerHTML = '';
    lightboxStage.classList.remove('group-stage');
    currentGroupState = null;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('viewing-media');
}

closeBtn.addEventListener('click', closeLightbox);

lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
        closeLightbox();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
    }
});
