    const POPUP_WAVES_BY_MESSAGE = [4, 7, 10, 13, 16, 20];
    const POPUP_SOUND_EFFECTS = [
      { name: "ding", type: "sine", frequencies: [1046, 1318], noteInterval: 0.1, duration: 0.32, gain: 0.035 },
      { name: "error", type: "sawtooth", frequencies: [190, 110], noteInterval: 0.09, duration: 0.28, gain: 0.025 },
      { name: "beep", type: "sine", frequencies: [988], noteInterval: 0, duration: 0.075, gain: 0.035 },
      { name: "click", type: "square", frequencies: [1450], noteInterval: 0, duration: 0.028, gain: 0.02 },
      { name: "alert", type: "triangle", frequencies: [880, 660, 880], noteInterval: 0.1, duration: 0.34, gain: 0.03 }
    ];

    const startButton = document.querySelector("#start-button");
    const startMenu = document.querySelector("#start-menu");
    const desktop = document.querySelector(".desktop");
    const bootScreen = document.querySelector("#boot-screen");
    const loginScreen = document.querySelector("#login-screen");
    const connectionScreen = document.querySelector("#connection-screen");
    const connectionProgressFill = document.querySelector("#connection-progress-fill");
    const windows = document.querySelectorAll(".window");
    const popupLayer = document.querySelector("#popup-layer");
    const popupToolbar = document.querySelector("#popup-toolbar");
    const popupStatus = document.querySelector("#popup-status");
    const relationshipTyping = document.querySelector("#relationship-typing");
    const notepadText = document.querySelector("#notepad-text");
    const notepadStatus = document.querySelector("#notepad-status");
    const notepadTitle = document.querySelector("#notepad-window .window-title");
    const README_TEXT = "Aquí irá el texto de presentación de la práctica que ahora no hay.";
    let notepadDocuments = new Map([["Borrador.txt", ""], ["Léeme.txt", README_TEXT]]);
    let activeNotepadDocument = "Borrador.txt";
    const photoViewer = document.querySelector("#photo-viewer");
    const viewerImage = document.querySelector("#photo-viewer-image");
    const viewerCaption = document.querySelector("#photo-viewer-caption");
    const familyPhotos = [...document.querySelectorAll(".cat-photo")];
    let currentFamilyPhoto = 0;
    let internetConnecting = false;
    let internetConnectionTimer = null;
    let bootTimer = null;
    let soundsMuted = false;

    function openNotepadDocument(filename) {
      if (!notepadDocuments.has(filename)) return;
      activeNotepadDocument = filename;
      notepadText.value = notepadDocuments.get(filename);
      notepadTitle.lastChild.textContent = ` ${filename} - Bloc de notas`;
      notepadStatus.textContent = `${filename} · Listo`;
      openWindow("notepad-window");
    }

    function showFamilyPhoto(index) {
      currentFamilyPhoto = (index + familyPhotos.length) % familyPhotos.length;
      const photo = familyPhotos[currentFamilyPhoto].querySelector("img");
      viewerImage.src = photo.src;
      viewerImage.alt = photo.alt;
      viewerCaption.textContent = familyPhotos[currentFamilyPhoto].querySelector(".cat-filename").textContent;
      if (!photoViewer.open) photoViewer.showModal();
    }

    familyPhotos.forEach((photo, index) => {
      photo.addEventListener("click", () => showFamilyPhoto(index));
    });
    document.querySelector(".close-photo-viewer").addEventListener("click", () => photoViewer.close());
    document.querySelector("#photo-viewer-previous").addEventListener("click", () => showFamilyPhoto(currentFamilyPhoto - 1));
    document.querySelector("#photo-viewer-next").addEventListener("click", () => showFamilyPhoto(currentFamilyPhoto + 1));
    photoViewer.addEventListener("click", (event) => {
      if (event.target === photoViewer) photoViewer.close();
    });
    photoViewer.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        photoViewer.close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showFamilyPhoto(currentFamilyPhoto - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showFamilyPhoto(currentFamilyPhoto + 1);
      }
    });

    const paintCanvas = document.querySelector("#paint-canvas");
    const paintContext = paintCanvas.getContext("2d");
    let paintColor = "#111111";
    let isPainting = false;
    paintContext.lineCap = "round";
    paintContext.lineJoin = "round";
    paintContext.lineWidth = 4;
    paintContext.fillStyle = "#fff";
    paintContext.fillRect(0, 0, paintCanvas.width, paintCanvas.height);

    function getPaintPoint(event) {
      const bounds = paintCanvas.getBoundingClientRect();
      return {
        x: (event.clientX - bounds.left) * paintCanvas.width / bounds.width,
        y: (event.clientY - bounds.top) * paintCanvas.height / bounds.height
      };
    }

    paintCanvas.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      isPainting = true;
      paintCanvas.setPointerCapture(event.pointerId);
      const point = getPaintPoint(event);
      paintContext.beginPath();
      paintContext.moveTo(point.x, point.y);
      paintContext.lineTo(point.x, point.y);
      paintContext.strokeStyle = paintColor;
      paintContext.stroke();
    });
    paintCanvas.addEventListener("pointermove", (event) => {
      if (!isPainting) return;
      const point = getPaintPoint(event);
      paintContext.lineTo(point.x, point.y);
      paintContext.strokeStyle = paintColor;
      paintContext.stroke();
    });
    const stopPainting = () => {
      isPainting = false;
      paintContext.closePath();
    };
    paintCanvas.addEventListener("pointerup", stopPainting);
    paintCanvas.addEventListener("pointercancel", stopPainting);
    document.querySelectorAll(".paint-color").forEach((button) => {
      button.addEventListener("click", () => {
        paintColor = button.dataset.color;
        document.querySelectorAll(".paint-color").forEach((colorButton) => {
          const selected = colorButton === button;
          colorButton.classList.toggle("selected", selected);
          colorButton.setAttribute("aria-pressed", String(selected));
        });
      });
    });
    document.querySelector("#paint-clear").addEventListener("click", () => {
      paintContext.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
      paintContext.fillStyle = "#fff";
      paintContext.fillRect(0, 0, paintCanvas.width, paintCanvas.height);
    });

    const popupMessages = window.POPUP_DATA.messages;
    const girlfriendMessages = [
      { sender: "novia: hola, ¿estás ahí?", text: "Hola, ¿estás ahí? Quería hablar contigo." },
      { sender: "novia: ¿por qué tardas tanto?", text: "Te escribí hace un rato. ¿No has visto mi mensaje?" },
      { sender: "novia: contéstame, por favor", text: "Te veo conectado. Me molesta tener que insistir para que me contestes." },
      { sender: "novia: ¿me estás ignorando?", text: "Siempre haces lo mismo y luego dices que no te diste cuenta." },
      { sender: "novia: ¿ya no te importo?", text: "Antes tenías ganas de hablar conmigo. Últimamente parece que te da igual." },
      { sender: "novia: estoy pensando en dejar lo nuestro", text: "No puedo seguir sintiéndome así. Estoy pensando seriamente en dejar lo nuestro si no podemos hablar." },
      { sender: "novia: lo dejamos, siempre estás igual.", text: "Estoy harta de esperar y de que pases de mí. Se acabó. Y no me escribas más." }
    ];
    const girlfriendAdMessages = window.POPUP_DATA.girlfriendAds.map((ad) => ({
      ...ad,
      text: `${girlfriendMessages[ad.quoteIndex].text} ${ad.text}`,
    }));
    const antivirusVariants = window.POPUP_DATA.antivirusVariants;
    let windowZIndex = 14;
    let popupSequence = 0;
    let relationshipStarted = false;
    let relationshipMessageIndex = 0;
    let relationshipWaveSequence = 0;
    let relationshipReplyPending = false;
    let popupSpawnTimer = null;
    let idlePopupTimer = null;
    const popupSpawnQueue = [];
    let messengerAudioContext = null;
    let lastPopupSound = null;
    let popupDeck = [];
    let featuredPopupShown = false;
    const antivirusTimers = new Map();
    const relationshipWaves = new Map();

    function setMenuOpen(open) {
      startMenu.hidden = !open;
      startButton.setAttribute("aria-expanded", String(open));
    }

    function scheduleIdlePopup() {
      if (idlePopupTimer !== null || !relationshipStarted || relationshipReplyPending
        || relationshipWaves.size > 0 || popupSpawnQueue.length > 0
        || document.getElementById("internet-window").hidden
        || document.querySelector("#relationship-notification").hidden
        || relationshipMessageIndex === girlfriendMessages.length - 1
        || popupLayer.querySelector(".retro-popup")) return;
      idlePopupTimer = window.setTimeout(() => {
        idlePopupTimer = null;
        if (relationshipReplyPending || relationshipWaves.size > 0 || popupSpawnQueue.length > 0
          || document.getElementById("internet-window").hidden
          || document.querySelector("#relationship-notification").hidden
          || relationshipMessageIndex === girlfriendMessages.length - 1
          || popupLayer.querySelector(".retro-popup")) {
          syncPopupActivity();
          return;
        }
        createPopup(null, null, "around-chat");
      }, Math.floor(3000 + Math.random() * 3001));
    }

    function syncPopupActivity() {
      const hasPopups = Boolean(popupLayer.querySelector(".retro-popup"));
      relationshipTyping.hidden = !hasPopups || document.querySelector("#relationship-notification").hidden;
      if (hasPopups) {
        window.clearTimeout(idlePopupTimer);
        idlePopupTimer = null;
      } else {
        scheduleIdlePopup();
      }
    }

    function showWindow(id) {
      const target = document.getElementById(id);
      if (!target) return;
      target.hidden = false;
      target.style.zIndex = id === "relationship-notification"
        ? "40"
        : String(++windowZIndex);
      document.querySelectorAll("[data-task-window]").forEach((task) => {
        const isTarget = task.dataset.taskWindow === id;
        if (isTarget) task.hidden = false;
        task.classList.toggle("active", isTarget);
      });
      setMenuOpen(false);
      if (id === "internet-window") startRelationshipStory();
    }

    function connectInternetExplorer() {
      if (internetConnecting) return;
      internetConnecting = true;
      setMenuOpen(false);
      connectionScreen.hidden = false;
      connectionScreen.setAttribute("aria-busy", "true");
      connectionProgressFill.style.transitionDuration = "";
      connectionProgressFill.style.width = "0";
      document.documentElement.classList.add("loading-cursor");
      const duration = 3000 + Math.floor(Math.random() * 1001);
      connectionProgressFill.style.setProperty("--connection-duration", `${duration}ms`);
      window.requestAnimationFrame(() => {
        connectionProgressFill.style.width = "100%";
      });
      internetConnectionTimer = window.setTimeout(() => {
        internetConnectionTimer = null;
        internetConnecting = false;
        connectionScreen.hidden = true;
        connectionScreen.setAttribute("aria-busy", "false");
        document.documentElement.classList.remove("loading-cursor");
        showWindow("internet-window");
      }, duration);
    }

    function openWindow(id) {
      const target = document.getElementById(id);
      if (!target) return;
      if (id === "internet-window" && target.hidden) {
        connectInternetExplorer();
        return;
      }
      showWindow(id);
    }

    function startRelationshipStory() {
      if (!relationshipStarted) {
        relationshipStarted = true;
      }
      if (!messengerAudioContext) initializeMessengerAudio();
      popupToolbar.hidden = false;
      if (document.querySelector("#relationship-notification").hidden) {
        showRelationshipMessage(relationshipMessageIndex);
      }
    }

    function initializeMessengerAudio(playOnResume = true) {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) return;
      if (!messengerAudioContext || messengerAudioContext.state === "closed") {
        messengerAudioContext = new AudioContextConstructor();
      }
      const resumeAudio = messengerAudioContext.resume();
      if (!playOnResume) {
        resumeAudio.catch((error) => {
          console.error("No se pudo activar el sonido de Windows Messenger.", error);
        });
        return;
      }
      resumeAudio.then(playMessengerSound).catch((error) => {
        console.error("No se pudo reproducir el sonido de Windows Messenger.", error);
        popupStatus.textContent = "Sonido no disponible · Windows Messenger";
      });
    }

    function playMessengerSound() {
      if (soundsMuted || !messengerAudioContext || messengerAudioContext.state !== "running") return;
      const now = messengerAudioContext.currentTime;
      const oscillator = messengerAudioContext.createOscillator();
      const volume = messengerAudioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(740, now);
      oscillator.frequency.setValueAtTime(988, now + 0.12);
      volume.gain.setValueAtTime(0.0001, now);
      volume.gain.linearRampToValueAtTime(0.12, now + 0.02);
      volume.gain.setValueAtTime(0.12, now + 0.13);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      oscillator.connect(volume);
      volume.connect(messengerAudioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.35);
    }

    function playPopupSound() {
      if (soundsMuted || !messengerAudioContext || messengerAudioContext.state !== "running") return;
      const availableSounds = POPUP_SOUND_EFFECTS.filter((sound) => sound.name !== lastPopupSound);
      const sound = availableSounds[Math.floor(Math.random() * availableSounds.length)];
      lastPopupSound = sound.name;
      const now = messengerAudioContext.currentTime;
      const oscillator = messengerAudioContext.createOscillator();
      const volume = messengerAudioContext.createGain();
      oscillator.type = sound.type;
      sound.frequencies.forEach((frequency, index) => {
        oscillator.frequency.setValueAtTime(frequency, now + index * sound.noteInterval);
      });
      volume.gain.setValueAtTime(0.0001, now);
      volume.gain.linearRampToValueAtTime(sound.gain, now + 0.006);
      volume.gain.setValueAtTime(sound.gain, now + sound.duration * 0.55);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + sound.duration);
      oscillator.connect(volume);
      volume.connect(messengerAudioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + sound.duration + 0.01);
    }

    function playAntivirusSound(variant) {
      if (soundsMuted || !messengerAudioContext || messengerAudioContext.state !== "running") return;
      const sounds = {
        scan: { type: "triangle", frequencies: [620, 390], interval: 0.14, duration: 0.32 },
        security: { type: "sine", frequencies: [280, 560, 840], interval: 0.08, duration: 0.36 },
        toast: { type: "sine", frequencies: [1047, 784], interval: 0.11, duration: 0.29 },
        install: { type: "square", frequencies: [330, 440, 554], interval: 0.1, duration: 0.34 },
        novia: { type: "sawtooth", frequencies: [720, 490, 260], interval: 0.09, duration: 0.35 }
      };
      const sound = sounds[variant] || sounds.security;
      const now = messengerAudioContext.currentTime;
      const volume = messengerAudioContext.createGain();
      const oscillator = messengerAudioContext.createOscillator();
      oscillator.type = sound.type;
      sound.frequencies.forEach((frequency, index) => {
        oscillator.frequency.setValueAtTime(frequency, now + index * sound.interval);
      });
      volume.gain.setValueAtTime(0.0001, now);
      volume.gain.linearRampToValueAtTime(0.045, now + 0.025);
      volume.gain.setValueAtTime(0.045, now + sound.duration * 0.6);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + sound.duration);
      oscillator.connect(volume);
      volume.connect(messengerAudioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + sound.duration + 0.01);
    }

    function selectAntivirusVariant() {
      const threatChance = Math.min(0.12 + relationshipMessageIndex * 0.14, 0.82);
      if (Math.random() >= threatChance) return null;
      return antivirusVariants[Math.floor(Math.random() * antivirusVariants.length)];
    }

    function startAntivirusAnimation(popup, variant) {
      if (variant === "scan") {
        const files = [
          "C:\\WINDOWS\\SYSTEM\\mapi32.dll",
          "C:\\ARCHIVOS\\MSN\\contactos.dat",
          "C:\\WINDOWS\\TEMP\\amor.tmp",
          "C:\\MIS DOCUMENTOS\\respuesta.txt"
        ];
        let progress = 12;
        const timer = window.setInterval(() => {
          if (!popup.isConnected) return;
          progress = Math.min(progress + 7, 100);
          const progressBar = popup.querySelector("[data-scan-progress]");
          const track = progressBar.closest(".antivirus-progress-track");
          progressBar.style.width = `${progress}%`;
          track.setAttribute("aria-valuenow", String(progress));
          popup.querySelector("[data-scan-file]").textContent = `Analizando: ${files[Math.floor(Math.random() * files.length)]}`;
          popup.querySelector("[data-threat-count]").textContent = String(1 + Math.floor(progress / 18));
        }, 650);
        antivirusTimers.set(popup, timer);
      }
      if (variant === "install") {
        let components = 3;
        const timer = window.setInterval(() => {
          if (!popup.isConnected) return;
          components = Math.min(components + 1 + Math.floor(Math.random() * 2), 47);
          popup.querySelector("[data-install-count]").textContent = String(components);
          popup.querySelector(".antivirus-progress-track").setAttribute("aria-valuenow", String(components));
          popup.querySelector("[data-install-progress]").style.width = `${components / 47 * 100}%`;
        }, 900);
        antivirusTimers.set(popup, timer);
      }
    }

    function showRelationshipMessage(index) {
      const message = girlfriendMessages[index];
      if (!message) return;
      document.querySelector("#relationship-sender").textContent = message.sender;
      document.querySelector("#relationship-message").textContent = message.text;
      const transcript = document.querySelector("#girlfriend-transcript");
      transcript.lastChild.textContent = ` ${message.text}`;
      const relationshipWindow = document.querySelector("#relationship-notification");
      relationshipWindow.hidden = false;
      relationshipWindow.style.zIndex = "40";
      const relationshipTask = document.querySelector('[data-task-window="relationship-notification"]');
      relationshipTask.hidden = false;
      document.querySelectorAll("[data-task-window]").forEach((task) => {
        task.classList.toggle("active", task === relationshipTask);
      });
      const isFinalMessage = index === girlfriendMessages.length - 1;
      const input = document.querySelector("#relationship-input");
      input.disabled = isFinalMessage || relationshipReplyPending;
      input.placeholder = isFinalMessage ? "Usuario bloqueado" : relationshipReplyPending ? "Cierra las ventanas emergentes..." : "Escribe una respuesta...";
      document.querySelector("#relationship-reply button").disabled = isFinalMessage || relationshipReplyPending;
      document.querySelector("#relationship-blocked").hidden = !isFinalMessage;
      syncPopupActivity();
      if (isFinalMessage) {
        document.querySelector("#messenger-contact-status").textContent = "novia · este usuario te ha bloqueado";
        document.querySelector(".messenger-contacts h2").textContent = "En línea (0)";
        document.querySelector("#messenger-presence").textContent = "Bloqueada";
        document.querySelector(".messenger-history p:first-child").lastChild.textContent = " novia te ha bloqueado.";
      }
      playMessengerSound();
      popupStatus.textContent = isFinalMessage ? "Windows Messenger · conversación finalizada" : "Windows Messenger · 1 mensaje nuevo";
    }

    function endRelationshipStory() {
      window.clearTimeout(popupSpawnTimer);
      popupSpawnTimer = null;
      window.clearTimeout(idlePopupTimer);
      idlePopupTimer = null;
      popupSpawnQueue.length = 0;
      antivirusTimers.forEach((timer) => window.clearInterval(timer));
      antivirusTimers.clear();
      popupLayer.querySelectorAll(".retro-popup").forEach((popup) => popup.remove());
      relationshipWaves.clear();
      relationshipReplyPending = false;
      document.querySelector("#relationship-notification").hidden = true;
      relationshipTyping.hidden = true;
      document.querySelector('[data-task-window="relationship-notification"]').hidden = true;
      popupToolbar.hidden = true;
      if (messengerAudioContext && messengerAudioContext.state !== "closed") {
        messengerAudioContext.close().catch((error) => {
          console.error("No se pudo cerrar el audio de Windows Messenger.", error);
        });
      }
      messengerAudioContext = null;
    }

    function removePopup(popup) {
      if (!popup.isConnected) return;
      const antivirusTimer = antivirusTimers.get(popup);
      if (antivirusTimer !== undefined) {
        window.clearInterval(antivirusTimer);
        antivirusTimers.delete(popup);
      }
      const wave = relationshipWaves.get(Number(popup.dataset.waveId));
      popup.remove();
      if (wave) {
        wave.remaining -= 1;
        if (wave.remaining === 0) relationshipWaves.delete(Number(popup.dataset.waveId));
      }
      finishReplyWaveIfCleared();
      if (popupSpawnQueue.length === 0 && popupLayer.querySelectorAll(".retro-popup").length === 0) {
        popupStatus.textContent = relationshipMessageIndex === girlfriendMessages.length - 1
          ? "Windows Messenger · conversación finalizada"
          : "Mensaje nuevo · Windows Messenger";
      } else {
        popupStatus.textContent = `${popupLayer.querySelectorAll(".retro-popup").length} ventana(s) abierta(s)`;
      }
      syncPopupActivity();
    }

    function finishReplyWaveIfCleared() {
      if (relationshipReplyPending && relationshipWaves.size === 0 && popupSpawnQueue.length === 0) {
        relationshipReplyPending = false;
        relationshipMessageIndex = Math.min(relationshipMessageIndex + 1, girlfriendMessages.length - 1);
        showRelationshipMessage(relationshipMessageIndex);
      }
    }

    function bringPopupToFront(popup) {
      const visiblePopups = [...popupLayer.querySelectorAll(".retro-popup")].filter((item) => item !== popup);
      visiblePopups.push(popup);
      visiblePopups.sort((first, second) =>
        Number(first.classList.contains("popup-layout-antivirus"))
        - Number(second.classList.contains("popup-layout-antivirus")));
      visiblePopups.forEach((item, index) => {
        item.style.zIndex = String(60 + index);
      });
    }

    function nextPopupMessage() {
      if (popupDeck.length === 0) {
        popupDeck = [...popupMessages, ...girlfriendAdMessages];
        for (let index = popupDeck.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [popupDeck[index], popupDeck[swapIndex]] = [popupDeck[swapIndex], popupDeck[index]];
        }
      }
      return popupDeck.pop();
    }

    function positionPopup(popup, placement, index) {
      const maxLeft = Math.max(8, popupLayer.clientWidth - popup.offsetWidth - 8);
      let maxTop = Math.max(8, popupLayer.clientHeight - popup.offsetHeight - 8);
      let left;
      let top;
      if (placement === "bottom-right") {
        left = maxLeft - 10;
        top = maxTop - 10;
      } else if (placement === "center") {
        left = (popupLayer.clientWidth - popup.offsetWidth) / 2;
        top = (popupLayer.clientHeight - popup.offsetHeight) / 2;
      } else if (placement === "chat") {
        const chatRect = document.querySelector("#relationship-notification").getBoundingClientRect();
        const layerRect = popupLayer.getBoundingClientRect();
        const chatCenterX = chatRect.left - layerRect.left + chatRect.width / 2;
        const chatCenterY = chatRect.top - layerRect.top + chatRect.height / 2;
        const offsets = [
          [-56, -20], [58, 18], [-85, 32], [90, -35], [0, 0]
        ];
        const [offsetX, offsetY] = offsets[index % offsets.length];
        left = chatCenterX - popup.offsetWidth / 2 + offsetX;
        top = chatCenterY - popup.offsetHeight / 2 + offsetY;
      } else if (placement === "around-chat") {
        const chatRect = document.querySelector("#relationship-notification").getBoundingClientRect();
        const layerRect = popupLayer.getBoundingClientRect();
        const chatLeft = chatRect.left - layerRect.left;
        const chatTop = chatRect.top - layerRect.top;
        const chatRight = chatLeft + chatRect.width;
        const chatBottom = chatTop + chatRect.height;
        const gap = 12;
        const horizontalPositions = [
          8,
          maxLeft,
          chatLeft - popup.offsetWidth - gap,
          chatRight + gap,
          chatLeft,
          chatRight - popup.offsetWidth,
          chatLeft + (chatRect.width - popup.offsetWidth) / 2
        ];
        const verticalPositions = [
          8,
          maxTop,
          chatTop - popup.offsetHeight - gap,
          chatBottom + gap,
          chatTop,
          chatBottom - popup.offsetHeight,
          chatTop + (chatRect.height - popup.offsetHeight) / 2
        ];
        const candidates = horizontalPositions.flatMap((x) => verticalPositions.map((y) => ({ x, y })))
          .filter(({ x, y }) => {
          const withinLayer = x >= 8 && x <= maxLeft && y >= 8 && y <= maxTop;
          const overlapsChat = x < chatRight + gap && x + popup.offsetWidth > chatLeft - gap
            && y < chatBottom + gap && y + popup.offsetHeight > chatTop - gap;
          return withinLayer && !overlapsChat;
        });
        const position = candidates[Math.floor(Math.random() * candidates.length)];
        if (position) {
          left = position.x;
          top = position.y;
        } else {
          const upperSpace = Math.max(0, chatTop - gap - 8);
          const lowerSpace = Math.max(0, popupLayer.clientHeight - chatBottom - gap - 8);
          const availableHeight = Math.max(upperSpace, lowerSpace);
          if (availableHeight < 80) return false;
          popup.style.maxHeight = `${availableHeight}px`;
          maxTop = Math.max(8, popupLayer.clientHeight - popup.offsetHeight - 8);
          const placeAbove = upperSpace > lowerSpace;
          left = chatLeft + (chatRect.width - popup.offsetWidth) / 2;
          top = placeAbove ? chatTop - popup.offsetHeight - gap : chatBottom + gap;
          if (top < 8 || top > maxTop) return false;
        }
      } else {
        const quadrant = index % 4;
        left = Math.floor(quadrant % 2) * maxLeft / 2 + Math.random() * maxLeft / 2;
        const verticalBand = [0.02, 0.16, 0.43, 0.73, 0.29][index % 5];
        top = (verticalBand + Math.random() * 0.24) * maxTop;
      }
      popup.style.left = `${Math.round(Math.max(8, Math.min(maxLeft, left)))}px`;
      popup.style.top = `${Math.round(Math.max(8, Math.min(maxTop, top)))}px`;
      return true;
    }

    function moveEvasivePopup(popup) {
      const maxLeft = Math.max(8, popupLayer.clientWidth - popup.offsetWidth - 8);
      const maxTop = Math.max(8, popupLayer.clientHeight - popup.offsetHeight - 8);
      const currentLeft = Number.parseFloat(popup.style.left) || 0;
      const currentTop = Number.parseFloat(popup.style.top) || 0;
      const direction = Math.random() < 0.5 ? -1 : 1;
      const horizontalMove = (80 + Math.random() * 100) * direction;
      const verticalMove = (60 + Math.random() * 90) * (Math.random() < 0.5 ? -1 : 1);
      popup.style.left = `${Math.round(Math.max(8, Math.min(maxLeft, currentLeft + horizontalMove)))}px`;
      popup.style.top = `${Math.round(Math.max(8, Math.min(maxTop, currentTop + verticalMove)))}px`;
      popup.dataset.evasions = String(Number(popup.dataset.evasions) + 1);
    }

    function buildPopupActions(message) {
      const buttons = message.buttons?.length ? message.buttons : ["Cerrar"];
      return `<div class="retro-popup-actions">${buttons.map((button) =>
        `<button type="button" data-dismiss>${button}</button>`
      ).join("")}</div>`;
    }

    function buildPopupHeadlineWords(text) {
      const fontClasses = ["popup-headline-impact", "popup-headline-comic", "popup-headline-black", "popup-headline-times"];
      return String(text).split(/\s+/).map((word, index) =>
        `<span class="popup-headline-word ${fontClasses[index % fontClasses.length]}">${word}</span>`
      ).join(" ");
    }

    function buildPopupHeadline(text, className = "") {
      return `<h3${className ? ` class="${className}"` : ""}>${buildPopupHeadlineWords(text)}</h3>`;
    }

    function buildPopupContent(message, template) {
      return `
        <div class="retro-popup-content">
          ${template === "ie" ? `<div class="popup-browser-address"><i class="bi bi-globe2"></i> ${message.address || "http://correo-gratis.example.com/bandeja"}</div>` : ""}
          ${template === "banner" ? `<div class="popup-ad-banner"><i class="bi bi-stars"></i><span>${message.banner}</span><i class="bi bi-stars"></i></div>` : ""}
          <span class="popup-stamp"><i class="bi ${message.icon}" aria-hidden="true"></i> &nbsp; ${template === "banner" ? "¡HAS SIDO SELECCIONADO!" : "MENSAJE IMPORTANTE"}</span>
          ${template === "banner" ? `<div class="popup-sticker">¡GRATIS!</div>` : ""}
          ${buildPopupHeadline(message.title)}
          <p>${message.text}</p>
          ${message.details || ""}
          ${template === "banner" ? `<div class="popup-download-card"><span>Premio digital edición limitada<br>¡Felicitaciones, visitante!</span></div>` : ""}
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildClassicPopup(message) {
      return buildPopupContent(message, "classic");
    }

    function buildAntivirusScanPopup(message) {
      return `
        <div class="retro-popup-content antivirus-scan-content">
          <span class="popup-stamp">${message.stamp}</span>
          <h3>${message.title}</h3>
          <p>${message.text}</p>
          <div class="antivirus-scan-file" data-scan-file>Analizando: C:\\WINDOWS\\SYSTEM\\mapi32.dll</div>
          <div class="antivirus-progress-track" role="progressbar" aria-label="Análisis de seguridad" aria-valuemin="0" aria-valuemax="100" aria-valuenow="12"><span data-scan-progress></span></div>
          <p class="antivirus-scan-count">Amenazas detectadas: <strong data-threat-count>1</strong></p>
          <p class="antivirus-scan-result" data-scan-result aria-live="polite"></p>
          <div class="retro-popup-actions"><button type="button" data-antivirus-clean>Limpiar ahora</button></div>
        </div>`;
    }

    function buildAntivirusSecurityPopup(message) {
      return `
        <div class="retro-popup-content antivirus-security-content">
          <div class="antivirus-shield" aria-hidden="true"><i class="bi bi-shield-fill-exclamation"></i></div>
          <div class="antivirus-security-copy">
            <span class="popup-stamp">${message.stamp}</span>
            <h3>${message.title}</h3>
            <p>${message.text}</p>
            <ul class="popup-virus-list"><li>Win32/NoviaFuriosa.A</li><li>Adware/PixelCeloso.B</li><li>Worm/Messenger2000</li></ul>
          </div>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildAntivirusToastPopup(message) {
      return `
        <div class="antivirus-toast-copy">
          <strong>${message.title}</strong>
          <span>${message.text}</span>
          <button type="button" data-antivirus-open>Abrir antivirus</button>
        </div>`;
    }

    function buildAntivirusInstallPopup(message) {
      return `
        <div class="retro-popup-content antivirus-install-content">
          <span class="popup-stamp">${message.stamp}</span>
          <div class="antivirus-installer-icon" aria-hidden="true"><i class="bi bi-shield-lock-fill"></i></div>
          <h3>${message.title}</h3>
          <p>${message.text}</p>
          <div class="antivirus-install-count"><strong data-install-count>3</strong> de 47 componentes</div>
          <div class="antivirus-progress-track" role="progressbar" aria-label="Instalación automática" aria-valuemin="0" aria-valuemax="47" aria-valuenow="3"><span data-install-progress></span></div>
          <p class="antivirus-install-note">Instalación automática en curso…</p>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildAntivirusNoviaPopup(message) {
      return `
        <div class="retro-popup-content antivirus-novia-content">
          <span class="popup-stamp">${message.stamp}</span>
          <div class="antivirus-novia-alert"><i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i> ARCHIVO SOSPECHOSO</div>
          <h3>${message.title}</h3>
          <p>${message.text}</p>
          <code>C:\\Messenger\\Contactos\\Novia.exe</code>
          <ul class="popup-virus-list"><li>Comportamiento: mensajes repetidos</li><li>Riesgo: alto nivel de reproches</li></ul>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildDialogPopup(message) {
      return `
        <div class="retro-popup-content popup-dialog-content">
          <div class="popup-dialog-message">
            <i class="bi ${message.icon}" data-dialog-type="${message.dialogType}" aria-hidden="true"></i>
            <div>${buildPopupHeadline(message.title, "popup-dialog-title")}<p>${message.text}</p></div>
          </div>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildIEPopup(message) {
      return `
        <div class="popup-browser-address"><i class="bi bi-globe2" aria-hidden="true"></i> ${message.address || "http://correo-gratis.example.com/bandeja"}</div>
        <div class="retro-popup-content popup-ie-content">
          ${buildPopupHeadline(message.title)}
          <p>${message.text}</p>
          ${buildPopupActions(message)}
        </div>
        <footer class="popup-ie-statusbar"><span>Listo</span><span><i class="bi bi-globe2" aria-hidden="true"></i> Internet</span></footer>`;
    }

    function buildBannerPopup(message) {
      return `
        <div class="popup-banner-art" data-popup-drag>
          <span>${message.stamp}</span>
          <button type="button" data-popup-close aria-label="Cerrar anuncio">×</button>
        </div>
        <div class="popup-banner-content">
          ${buildPopupHeadline(message.title)}
          <p>${message.text}</p>
          <div class="popup-price-star">${message.price}</div>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildAwardPopup(message) {
      return buildPopupContent(message, "banner");
    }

    function buildBlackPopup(message) {
      return `
        <div class="retro-popup-content popup-black-content" data-popup-drag>
          <span>${message.stamp}</span>
          ${buildPopupHeadline(message.title)}
          <p>${message.text}</p>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildStopPopup(message) {
      return `
        <div class="retro-popup-content popup-stop-content">
          <div class="popup-stop-sign"><strong>${buildPopupHeadlineWords(message.title)}</strong></div>
          <p>${message.text}</p>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildClickbaitPopup(message) {
      const headline = message.headlineParts.map((part) =>
        `<span${part.style ? ` class="clickbait-${part.style}"` : ""}>${part.text}</span>`
      ).join("");
      return `
        <div class="retro-popup-content popup-clickbait-content">
          <span class="popup-stamp">${message.stamp}</span>
          <h3>${headline}</h3>
          <p>${message.text}</p>
          ${buildPopupActions(message)}
        </div>`;
    }

    function buildDatingPopup(message) {
      return buildPopupContent(message, "dating");
    }

    const popupTemplates = {
      classic: buildClassicPopup,
      "antivirus-scan": buildAntivirusScanPopup,
      "antivirus-security": buildAntivirusSecurityPopup,
      "antivirus-toast": buildAntivirusToastPopup,
      "antivirus-install": buildAntivirusInstallPopup,
      "antivirus-novia": buildAntivirusNoviaPopup,
      dialog: buildDialogPopup,
      ie: buildIEPopup,
      banner: buildBannerPopup,
      award: buildAwardPopup,
      black: buildBlackPopup,
      stop: buildStopPopup,
      clickbait: buildClickbaitPopup,
      dating: buildDatingPopup
    };

    function createPopup(waveId = null, messageOverride = null, placement = "random", placementIndex = 0) {
      const message = messageOverride || nextPopupMessage();
      const buildTemplate = popupTemplates[message.template];
      if (!buildTemplate) throw new Error(`Plantilla de pop-up desconocida: ${message.template}`);
      const popup = document.createElement("section");
      const popupBehavior = !message.featured && popupSequence % 4 === 0
        ? "trap"
        : !message.featured && popupSequence % 4 === 2 ? "evasive" : "normal";
      popup.className = `retro-popup popup-skin-${message.skin} popup-size-${message.size} popup-layout-${message.layout} popup-template-${message.template}`;
      if (popupBehavior === "evasive") popup.classList.add("popup-evasive");
      popup.setAttribute("role", "dialog");
      popup.setAttribute("aria-label", message.title);
      if (waveId !== null) popup.dataset.waveId = String(waveId);
      if (message.featured) popup.dataset.featured = "true";
      if (popupBehavior === "evasive") popup.dataset.evasions = "0";
      const customBanner = message.template === "banner";
      popup.innerHTML = `${customBanner ? "" : `
        <header class="retro-popup-titlebar" data-popup-drag>
          <span><i class="bi bi-star-fill" aria-hidden="true"></i> ${message.stamp} <i class="bi bi-star-fill" aria-hidden="true"></i></span>
          <button type="button" data-popup-close aria-label="Cerrar ventana"${popupBehavior === "trap" ? ' class="popup-close-trap" title="Cerrar"' : ""}>×</button>
        </header>`}${buildTemplate(message)}`;
      const closeButton = popup.querySelector("[data-popup-close]");
      if (popupBehavior === "trap") closeButton.classList.add("popup-close-trap");
      popupLayer.append(popup);
      if (!positionPopup(popup, placement, placementIndex)) {
        popup.remove();
        syncPopupActivity();
        return;
      }
      bringPopupToFront(popup);
      syncPopupActivity();
      if (message.antivirus) {
        playAntivirusSound(message.variant);
        startAntivirusAnimation(popup, message.variant);
      }
      else if (!message.featured) playPopupSound();
      popup.addEventListener("pointerdown", () => bringPopupToFront(popup));
      closeButton.addEventListener("click", () => {
        if (popupBehavior !== "trap") {
          removePopup(popup);
          return;
        }
        const wave = relationshipWaves.get(Number(popup.dataset.waveId));
        if (wave) wave.remaining += 2;
        for (let index = 0; index < 2; index += 1) {
          popupSpawnQueue.push({
            waveId: popup.dataset.waveId ? Number(popup.dataset.waveId) : null,
            placement: "random",
            placementIndex: popupSequence + index
          });
        }
        if (popupSpawnTimer === null) spawnNextReplyPopup();
      });
      if (popupBehavior === "evasive") {
        closeButton.addEventListener("pointerenter", () => {
          const evasions = Number(popup.dataset.evasions);
          if (evasions < 2) moveEvasivePopup(popup);
        });
      }
      popup.querySelectorAll("[data-dismiss]").forEach((button) => {
        button.addEventListener("click", () => removePopup(popup));
      });
      popup.querySelector("[data-antivirus-clean]")?.addEventListener("click", () => {
        const timer = antivirusTimers.get(popup);
        if (timer !== undefined) {
          window.clearInterval(timer);
          antivirusTimers.delete(popup);
        }
        popup.querySelector("[data-scan-result]").textContent = "Error: requiere versión PRO";
        popup.querySelector("[data-antivirus-clean]").disabled = true;
      });
      popup.querySelector("[data-antivirus-open]")?.addEventListener("click", () => {
        const wave = relationshipWaves.get(Number(popup.dataset.waveId));
        if (wave) wave.remaining += 1;
        const waveId = popup.dataset.waveId ? Number(popup.dataset.waveId) : null;
        removePopup(popup);
        const fullAntivirus = antivirusVariants.find((variant) => variant.template === "antivirus-scan");
        createPopup(waveId, fullAntivirus, "random", popupSequence);
      });
      const dragHandle = popup.querySelector("[data-popup-drag]");
      dragHandle.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || event.target.closest("button")) return;
        const layerRect = popupLayer.getBoundingClientRect();
        const popupRect = popup.getBoundingClientRect();
        const offsetX = event.clientX - popupRect.left;
        const offsetY = event.clientY - popupRect.top;
        dragHandle.setPointerCapture(event.pointerId);

        const movePopup = (moveEvent) => {
          const maxX = popupLayer.clientWidth - popup.offsetWidth;
          const maxY = popupLayer.clientHeight - popup.offsetHeight;
          const left = moveEvent.clientX - layerRect.left - offsetX;
          const top = moveEvent.clientY - layerRect.top - offsetY;
          popup.style.left = `${Math.max(0, Math.min(maxX, left))}px`;
          popup.style.top = `${Math.max(0, Math.min(maxY, top))}px`;
          const recycleBin = document.querySelector('.desktop-icon[data-window="recycle-window"]');
          const recycleRect = recycleBin.getBoundingClientRect();
          const overRecycleBin = moveEvent.clientX >= recycleRect.left && moveEvent.clientX <= recycleRect.right
            && moveEvent.clientY >= recycleRect.top && moveEvent.clientY <= recycleRect.bottom;
          recycleBin.classList.toggle("drop-target", overRecycleBin);
        };
        const stopDragging = (upEvent) => {
          dragHandle.removeEventListener("pointermove", movePopup);
          dragHandle.removeEventListener("pointerup", stopDragging);
          dragHandle.removeEventListener("pointercancel", stopDragging);
          const recycleBin = document.querySelector('.desktop-icon[data-window="recycle-window"]');
          const recycleRect = recycleBin.getBoundingClientRect();
          const droppedOnRecycleBin = upEvent.type === "pointerup"
            && upEvent.clientX >= recycleRect.left && upEvent.clientX <= recycleRect.right
            && upEvent.clientY >= recycleRect.top && upEvent.clientY <= recycleRect.bottom;
          recycleBin.classList.remove("drop-target");
          if (droppedOnRecycleBin) removePopup(popup);
        };

        dragHandle.addEventListener("pointermove", movePopup);
        dragHandle.addEventListener("pointerup", stopDragging, { once: true });
        dragHandle.addEventListener("pointercancel", stopDragging, { once: true });
      });
      popupSequence += 1;
      popupStatus.textContent = `${popupLayer.querySelectorAll(".retro-popup").length} ventana(s) abierta(s)`;
    }

    function showFeaturedDatingPopup() {
      if (featuredPopupShown || document.getElementById("internet-window").hidden) return;
      featuredPopupShown = true;
      popupLayer.querySelectorAll(".retro-popup").forEach((popup) => popup.remove());
      relationshipWaves.clear();
      relationshipReplyPending = false;
      popupToolbar.hidden = false;
      createPopup(null, window.POPUP_DATA.featuredDating, "center");
      popupStatus.textContent = "¡Oferta especial!";
    }

    function appendSentMessageToChat(messageText) {
      const history = document.querySelector(".messenger-history");
      const paragraph = document.createElement("p");
      const sender = document.createElement("strong");
      const content = document.createElement("span");
      sender.textContent = "Tú:";
      content.textContent = messageText;
      paragraph.className = "messenger-outgoing";
      paragraph.append(sender, document.createTextNode(" "), content);
      history.append(paragraph);
      history.scrollTop = history.scrollHeight;
    }

    function appendDraft(messageText) {
      const draftEntry = `Tú: ${messageText}`;
      const currentDraft = notepadDocuments.get("Borrador.txt") || "";
      const updatedDraft = `${currentDraft.trimEnd()}${currentDraft.trim() ? "\n\n" : ""}${draftEntry}`;
      notepadDocuments.set("Borrador.txt", updatedDraft);
      if (activeNotepadDocument === "Borrador.txt") {
        notepadText.value = updatedDraft;
        notepadStatus.textContent = "Borrador.txt · Guardado";
      }
    }

    function startReplyAttempt() {
      if (!relationshipStarted || relationshipMessageIndex === girlfriendMessages.length - 1
        || document.getElementById("internet-window").hidden || relationshipReplyPending) return;
      const waveId = ++relationshipWaveSequence;
      window.clearTimeout(idlePopupTimer);
      idlePopupTimer = null;
      const popupCount = POPUP_WAVES_BY_MESSAGE[relationshipMessageIndex];
      const selectedAntivirus = selectAntivirusVariant();
      const antivirusIndex = selectedAntivirus ? Math.floor(Math.random() * popupCount) : -1;
      relationshipWaves.set(waveId, { remaining: popupCount });
      relationshipReplyPending = true;
      const input = document.querySelector("#relationship-input");
      input.disabled = true;
      input.placeholder = "Cierra las ventanas emergentes...";
      document.querySelector("#relationship-reply button").disabled = true;
      for (let index = 0; index < popupCount; index += 1) {
        popupSpawnQueue.push({
          waveId,
          placement: index === antivirusIndex && selectedAntivirus.template === "antivirus-toast"
            ? "bottom-right"
            : index >= 5 ? "chat" : "random",
          placementIndex: index >= 5 ? index - 5 : index,
          messageOverride: index === antivirusIndex ? selectedAntivirus : null
        });
      }
      spawnNextReplyPopup();
    }

    function submitRelationshipReply(messageText) {
      if (!messageText.trim() || !relationshipStarted || relationshipMessageIndex === girlfriendMessages.length - 1
        || document.getElementById("internet-window").hidden || relationshipReplyPending) return;
      appendSentMessageToChat(messageText);
      appendDraft(messageText);
      document.querySelector("#relationship-send-status").textContent = "No se pudo enviar el mensaje.";
      document.querySelector("#relationship-send-status").hidden = false;
      document.querySelector("#messenger-send-status").textContent = "No se pudo enviar el mensaje.";
      document.querySelector("#messenger-send-status").hidden = false;
      document.querySelector("#relationship-input").value = "";
      startReplyAttempt();
    }

    function spawnNextReplyPopup() {
      const nextPopup = popupSpawnQueue.shift();
      if (!nextPopup) {
        popupSpawnTimer = null;
        finishReplyWaveIfCleared();
        return;
      }
      createPopup(nextPopup.waveId, nextPopup.messageOverride || null, nextPopup.placement, nextPopup.placementIndex);
      popupSpawnTimer = window.setTimeout(spawnNextReplyPopup, Math.floor(100 + Math.random() * 201));
    }

    notepadText.addEventListener("input", () => {
      notepadDocuments.set(activeNotepadDocument, notepadText.value);
      notepadStatus.textContent = `${activeNotepadDocument} · Sin guardar`;
    });
    document.querySelector("#relationship-reply").addEventListener("submit", (event) => {
      event.preventDefault();
      submitRelationshipReply(document.querySelector("#relationship-input").value);
    });
    document.querySelector("#minimize-relationship").addEventListener("click", () => {
      document.querySelector("#relationship-notification").hidden = true;
      document.querySelector('[data-task-window="relationship-notification"]').classList.remove("active");
      document.querySelector('[data-task-window="internet-window"]').classList.add("active");
    });
    document.querySelector("#close-relationship").addEventListener("click", () => {
      window.clearTimeout(popupSpawnTimer);
      popupSpawnTimer = null;
      window.clearTimeout(idlePopupTimer);
      idlePopupTimer = null;
      popupSpawnQueue.length = 0;
      popupLayer.querySelectorAll(".retro-popup").forEach((popup) => popup.remove());
      relationshipWaves.clear();
      relationshipReplyPending = false;
      document.querySelector("#relationship-notification").hidden = true;
      const relationshipTask = document.querySelector('[data-task-window="relationship-notification"]');
      relationshipTask.hidden = true;
      relationshipTask.classList.remove("active");
      document.querySelector('[data-task-window="internet-window"]').classList.add("active");
      showFeaturedDatingPopup();
    });
    const relationshipTitlebar = document.querySelector("#relationship-titlebar");
    relationshipTitlebar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button")) return;
      const layerRect = popupLayer.getBoundingClientRect();
      const relationshipWindow = document.querySelector("#relationship-notification");
      const windowRect = relationshipWindow.getBoundingClientRect();
      const offsetX = event.clientX - windowRect.left;
      const offsetY = event.clientY - windowRect.top;
      relationshipWindow.style.transform = "none";
      relationshipWindow.style.left = `${windowRect.left - layerRect.left}px`;
      relationshipWindow.style.top = `${windowRect.top - layerRect.top}px`;
      relationshipTitlebar.setPointerCapture(event.pointerId);

      const moveWindow = (moveEvent) => {
        const maxLeft = popupLayer.clientWidth - relationshipWindow.offsetWidth;
        const maxTop = popupLayer.clientHeight - relationshipWindow.offsetHeight;
        relationshipWindow.style.left = `${Math.max(0, Math.min(maxLeft, moveEvent.clientX - layerRect.left - offsetX))}px`;
        relationshipWindow.style.top = `${Math.max(0, Math.min(maxTop, moveEvent.clientY - layerRect.top - offsetY))}px`;
      };
      const stopMoving = () => {
        relationshipTitlebar.removeEventListener("pointermove", moveWindow);
        relationshipTitlebar.removeEventListener("pointerup", stopMoving);
        relationshipTitlebar.removeEventListener("pointercancel", stopMoving);
      };

      relationshipTitlebar.addEventListener("pointermove", moveWindow);
      relationshipTitlebar.addEventListener("pointerup", stopMoving, { once: true });
      relationshipTitlebar.addEventListener("pointercancel", stopMoving, { once: true });
    });
    document.querySelector("#close-all-popups").addEventListener("click", () => {
      [...popupLayer.querySelectorAll(".retro-popup")].forEach(removePopup);
      if (relationshipMessageIndex < girlfriendMessages.length - 1) {
        popupStatus.textContent = "Ventanas cerradas · mensaje pendiente";
      }
    });
    document.querySelector("#close-browser").addEventListener("click", () => {
      closeWindow(document.getElementById("internet-window"));
    });

    function closeWindow(windowElement) {
      if (windowElement.id === "internet-window") endRelationshipStory();
      windowElement.hidden = true;
      const task = document.querySelector(`[data-task-window="${windowElement.id}"]`);
      if (task) {
        task.hidden = true;
        task.classList.remove("active");
      }
    }

    startButton.addEventListener("click", () => setMenuOpen(startMenu.hidden));

    function updateMuteButton() {
      const muteButton = document.querySelector("#mute-button");
      muteButton.setAttribute("aria-pressed", String(soundsMuted));
      muteButton.setAttribute("aria-label", soundsMuted ? "Activar sonido" : "Silenciar sonido");
      muteButton.title = soundsMuted ? "Activar sonido" : "Silenciar sonido";
      muteButton.querySelector("i").className = soundsMuted
        ? "bi bi-volume-mute-fill"
        : "bi bi-volume-up-fill";
    }

    document.querySelector("#mute-button").addEventListener("click", () => {
      soundsMuted = !soundsMuted;
      updateMuteButton();
      if (!messengerAudioContext || messengerAudioContext.state === "closed") return;
      const audioAction = soundsMuted ? messengerAudioContext.suspend() : messengerAudioContext.resume();
      audioAction.catch((error) => {
        console.error(soundsMuted ? "No se pudo silenciar el sonido." : "No se pudo activar el sonido.", error);
      });
    });

    document.querySelectorAll("[data-window]").forEach((shortcut) => {
      shortcut.addEventListener("click", () => {
        if (shortcut.dataset.window === "notepad-window") openNotepadDocument("Borrador.txt");
        else openWindow(shortcut.dataset.window);
      });
    });
    document.querySelectorAll("[data-notepad-document]").forEach((shortcut) => {
      shortcut.addEventListener("click", () => openNotepadDocument(shortcut.dataset.notepadDocument));
    });

    document.querySelectorAll("[data-task-window]").forEach((task) => {
      task.addEventListener("click", () => {
        const target = document.getElementById(task.dataset.taskWindow);
        if (target.hidden) openWindow(target.id);
        else target.style.zIndex = String(++windowZIndex);
      });
    });

    windows.forEach((windowElement) => {
      windowElement.querySelector(".close").addEventListener("click", () => closeWindow(windowElement));
      windowElement.querySelector(".minimize").addEventListener("click", () => {
        if (windowElement.id === "internet-window") endRelationshipStory();
        windowElement.hidden = true;
        const task = document.querySelector(`[data-task-window="${windowElement.id}"]`);
        if (task) task.classList.remove("active");
      });
      windowElement.querySelectorAll(".close-window").forEach((button) => {
        button.addEventListener("click", () => closeWindow(windowElement));
      });

      const titlebar = windowElement.querySelector(".window-titlebar");
      titlebar.addEventListener("pointerdown", (event) => {
        if (event.target.closest("button")) return;
        windowElement.style.zIndex = String(++windowZIndex);
        const rect = windowElement.getBoundingClientRect();
        const offsetX = event.clientX - rect.left;
        const offsetY = event.clientY - rect.top;
        windowElement.style.transform = "none";
        windowElement.style.left = `${rect.left}px`;
        windowElement.style.top = `${rect.top}px`;
        titlebar.setPointerCapture(event.pointerId);

        const moveWindow = (moveEvent) => {
          const maxLeft = window.innerWidth - windowElement.offsetWidth;
          const maxTop = window.innerHeight - windowElement.offsetHeight - 55;
          windowElement.style.left = `${Math.max(0, Math.min(maxLeft, moveEvent.clientX - offsetX))}px`;
          windowElement.style.top = `${Math.max(0, Math.min(maxTop, moveEvent.clientY - offsetY))}px`;
        };
        const stopMoving = () => {
          titlebar.removeEventListener("pointermove", moveWindow);
          titlebar.removeEventListener("pointerup", stopMoving);
        };

        titlebar.addEventListener("pointermove", moveWindow);
        titlebar.addEventListener("pointerup", stopMoving, { once: true });
      });
    });

    document.querySelectorAll(".menu-link[data-window]").forEach((link) => {
      link.addEventListener("click", () => openWindow(link.dataset.window));
    });

    document.addEventListener("click", (event) => {
      if (!startMenu.hidden && !startMenu.contains(event.target) && !startButton.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.querySelector("#power-button").addEventListener("click", () => {
      setMenuOpen(false);
      document.querySelector(".welcome-note h1").textContent = "Hasta pronto.";
      document.querySelector(".welcome-note p").textContent = "Puedes cerrar esta pestaña cuando quieras.";
    });

    function restartExperience() {
      window.clearTimeout(bootTimer);
      bootTimer = null;
      window.clearTimeout(internetConnectionTimer);
      internetConnectionTimer = null;
      internetConnecting = false;
      connectionScreen.hidden = true;
      connectionScreen.setAttribute("aria-busy", "false");
      connectionProgressFill.style.width = "0";
      document.documentElement.classList.remove("loading-cursor");

      endRelationshipStory();
      relationshipStarted = false;
      relationshipMessageIndex = 0;
      relationshipWaveSequence = 0;
      relationshipReplyPending = false;
      popupSequence = 0;
      popupDeck = [];
      featuredPopupShown = false;
      windowZIndex = 14;
      soundsMuted = false;
      updateMuteButton();
      setMenuOpen(false);

      const relationshipWindow = document.querySelector("#relationship-notification");
      relationshipWindow.hidden = true;
      relationshipWindow.style.removeProperty("left");
      relationshipWindow.style.removeProperty("top");
      relationshipWindow.style.removeProperty("transform");
      relationshipWindow.style.zIndex = "40";
      relationshipTyping.hidden = true;
      document.querySelector('[data-task-window="relationship-notification"]').hidden = true;
      document.querySelector('[data-task-window="relationship-notification"]').classList.remove("active");
      document.querySelector("#relationship-sender").textContent = girlfriendMessages[0].sender;
      document.querySelector("#relationship-message").textContent = girlfriendMessages[0].text;
      document.querySelector("#relationship-input").value = "";
      document.querySelector("#relationship-input").disabled = false;
      document.querySelector("#relationship-input").placeholder = "Escribe una respuesta...";
      document.querySelector("#relationship-reply button").disabled = false;
      document.querySelector("#relationship-blocked").hidden = true;
      document.querySelector("#relationship-send-status").textContent = "";
      document.querySelector("#relationship-send-status").hidden = true;
      document.querySelector("#messenger-send-status").textContent = "";
      document.querySelector("#messenger-send-status").hidden = true;
      document.querySelector(".messenger-history p:first-child").lastChild.textContent = " novia está conectada.";
      document.querySelector("#girlfriend-transcript").lastChild.textContent = ` ${girlfriendMessages[0].text}`;
      document.querySelectorAll(".messenger-outgoing").forEach((message) => message.remove());
      document.querySelector("#messenger-contact-status").textContent = "novia · disponible";
      document.querySelector(".messenger-contacts h2").textContent = "En línea (1)";
      document.querySelector("#messenger-presence").textContent = "Disponible";

      windows.forEach((windowElement) => {
        windowElement.hidden = windowElement.id !== "computer-window";
        windowElement.style.removeProperty("left");
        windowElement.style.removeProperty("top");
        windowElement.style.removeProperty("transform");
        windowElement.style.removeProperty("z-index");
      });
      document.querySelectorAll("[data-task-window]").forEach((task) => {
        const isWelcome = task.dataset.taskWindow === "computer-window";
        task.hidden = !isWelcome;
        task.classList.toggle("active", isWelcome);
      });
      document.querySelector(".welcome-note h1").textContent = "Bienvenido.";
      document.querySelector(".welcome-note p").textContent = "Un escritorio para volver a los buenos tiempos.";

      notepadDocuments = new Map([["Borrador.txt", ""], ["Léeme.txt", README_TEXT]]);
      activeNotepadDocument = "Borrador.txt";
      notepadText.value = "";
      notepadTitle.lastChild.textContent = " Borrador.txt - Bloc de notas";
      notepadStatus.textContent = "Borrador.txt · Listo";
      paintContext.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
      paintContext.fillStyle = "#fff";
      paintContext.fillRect(0, 0, paintCanvas.width, paintCanvas.height);
      document.querySelectorAll(".paint-color").forEach((button) => {
        const selected = button.dataset.color === "#111111";
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      paintColor = "#111111";
      isPainting = false;
      currentFamilyPhoto = 0;
      if (photoViewer.open) photoViewer.close();

      popupStatus.textContent = "Windows Messenger";
      popupToolbar.hidden = true;
      document.querySelector("#warning-screen").hidden = true;
      bootScreen.hidden = false;
      loginScreen.hidden = true;
      desktop.inert = true;
      startBootSequence();
    }

    document.querySelector("#restart-button").addEventListener("click", restartExperience);

    function startBootSequence() {
      window.clearTimeout(bootTimer);
      document.querySelector("#warning-screen").hidden = true;
      bootScreen.hidden = false;
      loginScreen.hidden = true;
      desktop.inert = true;
      document.documentElement.classList.add("loading-cursor");
      const bootProgress = document.querySelector(".boot-progress-track span");
      bootProgress.style.animation = "none";
      void bootProgress.offsetWidth;
      bootProgress.style.animation = "";
      bootTimer = window.setTimeout(() => {
        bootTimer = null;
        bootScreen.hidden = true;
        loginScreen.hidden = false;
        document.documentElement.classList.remove("loading-cursor");
      }, 2700);
    }

    document.querySelector("#enter-experience").addEventListener("click", () => {
      document.querySelector("#warning-screen").hidden = true;
      desktop.inert = false;
      initializeMessengerAudio(false);
    });

    document.querySelector("#login-accept").addEventListener("click", () => {
      loginScreen.hidden = true;
      document.querySelector("#warning-screen").hidden = false;
    });

    startBootSequence();

    function updateClock() {
      const now = new Date();
      const time = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" }).format(now);
      const date = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" }).format(now);
      document.querySelector("#clock").innerHTML = `${time}<br>${date}`;
    }

    updateClock();
    window.setInterval(updateClock, 30_000);
