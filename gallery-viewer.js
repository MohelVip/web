(() => {
    const gallery = document.querySelector('[data-gallery-photos]');
    const viewer = document.getElementById('gallery-viewer');
    const stage = viewer.querySelector('.gallery-viewer__stage');
    const buttons = Array.from(gallery.querySelectorAll('[data-gallery-open]'));
    const navigation = viewer.querySelector('.gallery-viewer__navigation');
    const status = viewer.querySelector('[data-gallery-viewer-status]');
    let opener;
    let current = 0;
    let touch;

    navigation.hidden = buttons.length < 2;

    function showPhoto(thumbnail, source) {
        const photo = document.createElement('img');
        photo.className = 'gallery-viewer__image';
        photo.alt = thumbnail.alt;
        photo.src = source;
        stage.replaceChildren(photo);
        status.textContent = thumbnail.alt;
    }

    function move(step) {
        if (!viewer.open || buttons.length < 2) return;
        current = (current + step + buttons.length) % buttons.length;
        const thumbnail = buttons[current].querySelector('img');
        showPhoto(thumbnail, thumbnail.currentSrc || thumbnail.src);
    }

    gallery.addEventListener('click', event => {
        const button = event.target.closest('[data-gallery-open]');
        if (!button || viewer.open) return;

        const thumbnail = button.querySelector('img');
        const source = thumbnail.currentSrc || thumbnail.src;
        if (typeof viewer.showModal !== 'function') {
            window.location.assign(source);
            return;
        }

        current = buttons.indexOf(button);
        showPhoto(thumbnail, source);
        opener = button;
        viewer.showModal();
    });

    viewer.querySelector('[data-gallery-viewer-prev]').addEventListener('click', () => move(-1));
    viewer.querySelector('[data-gallery-viewer-next]').addEventListener('click', () => move(1));
    viewer.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? 1 : -1);
    });

    stage.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'touch') return;
        touch = event.isPrimary ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined;
    });
    stage.addEventListener('pointerup', event => {
        if (event.pointerId !== touch?.id) return;
        const x = event.clientX - touch.x;
        const y = event.clientY - touch.y;
        touch = undefined;
        if (Math.abs(x) >= 45 && Math.abs(x) > 1.5 * Math.abs(y)) move(x > 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', () => { touch = undefined; });

    viewer.addEventListener('close', () => {
        touch = undefined;
        opener?.focus({ preventScroll: true });
    });
})();
