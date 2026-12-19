// The generic texts of the install button, the version dialog and the update messages, in every
// language the standards ship (PWA standards UX-06). Generic: copy unchanged into every app.
//
// English comes from install.js and update.js themselves, plus the dialog's static texts in
// index.html (the data-i18n="dialog…" keys). The browsers' menu items in the install steps are
// named as well as we know them in each language, but not yet checked on real devices: check
// them, and correct them here, in the standard. A new language is also added here, for every app.

import { INSTALL_MESSAGES } from "./install.js";
import { UPDATE_MESSAGES } from "./update.js";

const DIALOG_MESSAGES = {
  dialogVersion: "Version",
  dialogThisIsVersion: "This is version",
  dialogCheckAgain: "Check again",
  dialogInstall: "Install",
  dialogInstallIntro:
    "Installed, {app} opens in its own window like any other app and works without an internet connection.",
  dialogInstallNow: "Install now",
  dialogClose: "Close",
};

export const PWA_MESSAGES = {
  en: { ...UPDATE_MESSAGES, ...INSTALL_MESSAGES, ...DIALOG_MESSAGES },

  de: {
    versionWithBuild: "{version} (Build {build})",
    offlineReady: "{app} funktioniert jetzt auch offline.",
    updateReady: "Eine neue Version von {app} ist bereit.",
    updateAction: "Aktualisieren",
    updateDownloading: "Die neue Version von {app} wird geladen …",
    updateFailed: "Die neue Version konnte nicht geladen werden. Prüfe die Verbindung und versuche es noch einmal.",
    stepsIos:
      'Tippe auf <b>Teilen</b> <span aria-hidden="true">(□↑)</span> und dann auf <b>Zum Home-Bildschirm</b>.',
    stepsMacSafari: "Wähle in der Menüleiste <b>Ablage → Zum Dock hinzufügen</b>.",
    stepsFirefoxAndroid:
      'Öffne das Menü <span aria-hidden="true">(⋮)</span> und wähle <b>Zum Startbildschirm hinzufügen</b>.',
    stepsFirefox:
      "Firefox kann auf dem Desktop auf den meisten Systemen keine Web-Apps installieren. {app} funktioniert " +
      "in diesem Browser nach dem ersten Besuch trotzdem offline; öffne einfach diese Adresse. Zum " +
      "Installieren öffne sie in Chrome, Edge oder Safari.",
    stepsChromium:
      "Nutze das Installations-Symbol rechts in der Adressleiste oder das Browsermenü → <b>{app} installieren</b> " +
      "(auf Android: <b>Zum Startbildschirm hinzufügen</b>). Ist die App schon installiert, öffne sie über deine Apps.",
    stepsInsecure:
      "Installation und Offline-Nutzung brauchen eine sichere Verbindung. Öffne {app} über eine " +
      "<b>https://</b>-Adresse oder auf diesem Computer über <b>localhost</b>.",
    statusChecking: "Suche nach der neuesten Version …",
    statusUpdating: "Die neue Version wird geladen … {app} lädt neu, sobald sie bereit ist.",
    statusLatest: "Du hast die neueste Version.",
    statusUnknown: "Der Server ist nicht erreichbar, um nach einer neueren Version zu suchen (offline?).",
    statusNewerVersion: "Eine neuere Version ist verfügbar: {version}.",
    statusNewerReady: "Eine neuere Version ist bereit.",
    buttonInstall: "Installieren",
    buttonUpdate: "Aktualisieren",
    buttonUpdating: "Wird aktualisiert …",
    buttonVersion: "v{version}",
    titleInstall: "{app} installieren; Version",
    titleNewer: "Eine neuere Version von {app} ist verfügbar",
    titleInstalled: "{app} {version}: {note}",
    noteNewer: "eine neuere Version ist verfügbar",
    noteLatest: "das ist die neueste Version",
    noteChecking: "suche nach einer neueren Version",
    noteUnknown: "kann nicht nach einer neueren Version suchen",
    updateNow: "Jetzt aktualisieren",
    offlineUnavailable: "Über diese Verbindung ist keine Offline-Nutzung möglich.",
    offlinePending: "Offline-Nutzung wird vorbereitet …",
    offlineStatusReady: "Bereit für die Offline-Nutzung auf diesem Gerät.",
    installedToast: "{app} ist installiert. Öffne es über deine Apps; es funktioniert ohne Internet.",
    notInstalledToast: "Nicht installiert. Du kannst {app} später über denselben Knopf installieren.",
    dialogVersion: "Version",
    dialogThisIsVersion: "Dies ist Version",
    dialogCheckAgain: "Erneut prüfen",
    dialogInstall: "Installieren",
    dialogInstallIntro:
      "Installiert öffnet sich {app} wie jede andere App in einem eigenen Fenster und funktioniert ohne Internetverbindung.",
    dialogInstallNow: "Jetzt installieren",
    dialogClose: "Schließen",
  },

  fr: {
    versionWithBuild: "{version} (build {build})",
    offlineReady: "{app} fonctionne maintenant hors ligne.",
    updateReady: "Une nouvelle version de {app} est prête.",
    updateAction: "Mettre à jour",
    updateDownloading: "Téléchargement de la nouvelle version de {app}…",
    updateFailed: "Impossible de télécharger la nouvelle version. Vérifiez la connexion et réessayez.",
    stepsIos:
      'Touchez le bouton <b>Partager</b> <span aria-hidden="true">(□↑)</span>, puis <b>Sur l’écran d’accueil</b>.',
    stepsMacSafari: "Dans la barre des menus, choisissez <b>Fichier → Ajouter au Dock</b>.",
    stepsFirefoxAndroid:
      'Ouvrez le menu <span aria-hidden="true">(⋮)</span> et choisissez <b>Ajouter à l’écran d’accueil</b>.',
    stepsFirefox:
      "Sur ordinateur, Firefox ne peut pas installer d’applications web sur la plupart des systèmes. Après la " +
      "première visite, {app} fonctionne quand même hors ligne dans ce navigateur\u00a0: ouvrez simplement " +
      "cette adresse. Pour l’installer, ouvrez-la dans Chrome, Edge ou Safari.",
    stepsChromium:
      "Utilisez l’icône d’installation à droite de la barre d’adresse, ou le menu du navigateur → " +
      "<b>Installer {app}</b> (sur Android\u00a0: <b>Ajouter à l’écran d’accueil</b>). Si elle est déjà " +
      "installée, ouvrez-la depuis vos applications.",
    stepsInsecure:
      "L’installation et l’utilisation hors ligne nécessitent une connexion sécurisée. Ouvrez {app} via une " +
      "adresse <b>https://</b>, ou sur cet ordinateur via <b>localhost</b>.",
    statusChecking: "Recherche de la dernière version…",
    statusUpdating: "Téléchargement de la nouvelle version… {app} se recharge dès qu’elle est prête.",
    statusLatest: "Vous avez la dernière version.",
    statusUnknown: "Impossible de joindre le serveur pour chercher une version plus récente (hors ligne\u00a0?).",
    statusNewerVersion: "Une version plus récente est disponible\u00a0: {version}.",
    statusNewerReady: "Une version plus récente est prête.",
    buttonInstall: "Installer",
    buttonUpdate: "Mettre à jour",
    buttonUpdating: "Mise à jour…",
    buttonVersion: "v{version}",
    titleInstall: "Installer {app}\u00a0; version",
    titleNewer: "Une version plus récente de {app} est disponible",
    titleInstalled: "{app} {version}\u00a0: {note}",
    noteNewer: "une version plus récente est disponible",
    noteLatest: "c’est la dernière version",
    noteChecking: "recherche d’une version plus récente",
    noteUnknown: "impossible de chercher une version plus récente",
    updateNow: "Mettre à jour maintenant",
    offlineUnavailable: "L’utilisation hors ligne n’est pas possible avec cette connexion.",
    offlinePending: "Préparation de l’utilisation hors ligne…",
    offlineStatusReady: "Prêt pour une utilisation hors ligne sur cet appareil.",
    installedToast: "{app} est installée. Ouvrez-la depuis vos applications\u00a0; elle fonctionne sans internet.",
    notInstalledToast: "Non installée. Vous pourrez installer {app} plus tard avec le même bouton.",
    dialogVersion: "Version",
    dialogThisIsVersion: "Vous utilisez la version",
    dialogCheckAgain: "Vérifier à nouveau",
    dialogInstall: "Installation",
    dialogInstallIntro:
      "Une fois installée, {app} s’ouvre dans sa propre fenêtre comme toute autre application et fonctionne " +
      "sans connexion internet.",
    dialogInstallNow: "Installer maintenant",
    dialogClose: "Fermer",
  },

  es: {
    versionWithBuild: "{version} (compilación {build})",
    offlineReady: "{app} ya funciona sin conexión.",
    updateReady: "Hay una nueva versión de {app} lista.",
    updateAction: "Actualizar",
    updateDownloading: "Descargando la nueva versión de {app}…",
    updateFailed: "No se pudo descargar la nueva versión. Comprueba la conexión e inténtalo de nuevo.",
    stepsIos:
      'Toca el botón <b>Compartir</b> <span aria-hidden="true">(□↑)</span> y luego <b>Añadir a pantalla de inicio</b>.',
    stepsMacSafari: "En la barra de menús, elige <b>Archivo → Añadir al Dock</b>.",
    stepsFirefoxAndroid:
      'Abre el menú <span aria-hidden="true">(⋮)</span> y elige <b>Añadir a pantalla de inicio</b>.',
    stepsFirefox:
      "En el ordenador, Firefox no puede instalar aplicaciones web en la mayoría de los sistemas. Aun así, " +
      "{app} funciona sin conexión en este navegador tras la primera visita; solo abre esta dirección. " +
      "Para instalarla, ábrela en Chrome, Edge o Safari.",
    stepsChromium:
      "Usa el icono de instalación a la derecha de la barra de direcciones, o el menú del navegador → " +
      "<b>Instalar {app}</b> (en Android: <b>Añadir a pantalla de inicio</b>). Si ya está instalada, " +
      "ábrela desde tus aplicaciones.",
    stepsInsecure:
      "Instalar y usar sin conexión requiere una conexión segura. Abre {app} mediante una dirección " +
      "<b>https://</b>, o en este ordenador mediante <b>localhost</b>.",
    statusChecking: "Buscando la última versión…",
    statusUpdating: "Descargando la nueva versión… {app} se recargará cuando esté lista.",
    statusLatest: "Tienes la última versión.",
    statusUnknown: "No se puede contactar con el servidor para buscar una versión más reciente (¿sin conexión?).",
    statusNewerVersion: "Hay una versión más reciente disponible: {version}.",
    statusNewerReady: "Hay una versión más reciente lista.",
    buttonInstall: "Instalar",
    buttonUpdate: "Actualizar",
    buttonUpdating: "Actualizando…",
    buttonVersion: "v{version}",
    titleInstall: "Instalar {app}; versión",
    titleNewer: "Hay una versión más reciente de {app} disponible",
    titleInstalled: "{app} {version}: {note}",
    noteNewer: "hay una versión más reciente disponible",
    noteLatest: "es la última versión",
    noteChecking: "buscando una versión más reciente",
    noteUnknown: "no se puede buscar una versión más reciente",
    updateNow: "Actualizar ahora",
    offlineUnavailable: "El uso sin conexión no está disponible con esta conexión.",
    offlinePending: "Preparando el uso sin conexión…",
    offlineStatusReady: "Lista para usar sin conexión en este dispositivo.",
    installedToast: "{app} está instalada. Ábrela desde tus aplicaciones; funciona sin internet.",
    notInstalledToast: "No se instaló. Puedes instalar {app} más tarde con el mismo botón.",
    dialogVersion: "Versión",
    dialogThisIsVersion: "Esta es la versión",
    dialogCheckAgain: "Comprobar de nuevo",
    dialogInstall: "Instalar",
    dialogInstallIntro:
      "Una vez instalada, {app} se abre en su propia ventana como cualquier otra aplicación y funciona sin " +
      "conexión a internet.",
    dialogInstallNow: "Instalar ahora",
    dialogClose: "Cerrar",
  },

  id: {
    versionWithBuild: "{version} (build {build})",
    offlineReady: "{app} sekarang bisa digunakan secara offline.",
    updateReady: "Versi baru {app} sudah siap.",
    updateAction: "Perbarui",
    updateDownloading: "Mengunduh versi baru {app}…",
    updateFailed: "Versi baru tidak dapat diunduh. Periksa koneksi dan coba lagi.",
    stepsIos:
      'Ketuk tombol <b>Bagikan</b> <span aria-hidden="true">(□↑)</span>, lalu <b>Tambah ke Layar Utama</b>.',
    // The macOS menu items stay English here (not checked whether macOS has Indonesian menus).
    stepsMacSafari: "Di bar menu, pilih <b>File → Add to Dock</b>.",
    stepsFirefoxAndroid:
      'Buka menu <span aria-hidden="true">(⋮)</span> dan pilih <b>Tambahkan ke layar Beranda</b>.',
    stepsFirefox:
      "Firefox di desktop tidak dapat menginstal aplikasi web di sebagian besar sistem. {app} tetap bisa " +
      "digunakan secara offline di browser ini setelah kunjungan pertama; cukup buka alamat ini. Untuk " +
      "menginstalnya, buka di Chrome, Edge, atau Safari.",
    stepsChromium:
      "Gunakan ikon instal di ujung kanan bilah alamat, atau menu browser → <b>Instal {app}</b> (di Android: " +
      "<b>Tambahkan ke Layar utama</b>). Jika sudah terinstal, buka dari daftar aplikasi Anda.",
    stepsInsecure:
      "Instalasi dan penggunaan offline memerlukan koneksi yang aman. Buka {app} melalui alamat " +
      "<b>https://</b>, atau di komputer ini melalui <b>localhost</b>.",
    statusChecking: "Mencari versi terbaru…",
    statusUpdating: "Mengunduh versi baru… {app} akan dimuat ulang setelah siap.",
    statusLatest: "Anda menggunakan versi terbaru.",
    statusUnknown: "Tidak dapat menghubungi server untuk mencari versi yang lebih baru (offline?).",
    statusNewerVersion: "Versi yang lebih baru tersedia: {version}.",
    statusNewerReady: "Versi yang lebih baru sudah siap.",
    buttonInstall: "Instal",
    buttonUpdate: "Perbarui",
    buttonUpdating: "Memperbarui…",
    buttonVersion: "v{version}",
    titleInstall: "Instal {app}; versi",
    titleNewer: "Versi {app} yang lebih baru tersedia",
    titleInstalled: "{app} {version}: {note}",
    noteNewer: "versi yang lebih baru tersedia",
    noteLatest: "ini versi terbaru",
    noteChecking: "mencari versi yang lebih baru",
    noteUnknown: "tidak dapat mencari versi yang lebih baru",
    updateNow: "Perbarui sekarang",
    offlineUnavailable: "Penggunaan offline tidak tersedia pada koneksi ini.",
    offlinePending: "Menyiapkan penggunaan offline…",
    offlineStatusReady: "Siap digunakan secara offline di perangkat ini.",
    installedToast: "{app} sudah terinstal. Buka dari daftar aplikasi Anda; aplikasi ini berfungsi tanpa internet.",
    notInstalledToast: "Tidak diinstal. Anda dapat menginstal {app} nanti dengan tombol yang sama.",
    dialogVersion: "Versi",
    dialogThisIsVersion: "Ini adalah versi",
    dialogCheckAgain: "Periksa lagi",
    dialogInstall: "Instal",
    dialogInstallIntro:
      "Setelah diinstal, {app} terbuka di jendelanya sendiri seperti aplikasi lain dan berfungsi tanpa koneksi internet.",
    dialogInstallNow: "Instal sekarang",
    dialogClose: "Tutup",
  },

  // Simplified Chinese (i18n.js sets lang="zh-Hans").
  zh: {
    versionWithBuild: "{version}（构建 {build}）",
    offlineReady: "{app} 现在可以离线使用了。",
    updateReady: "{app} 的新版本已就绪。",
    updateAction: "更新",
    updateDownloading: "正在下载 {app} 的新版本…",
    updateFailed: "无法下载新版本。请检查网络连接后重试。",
    stepsIos: '轻点<b>共享</b>按钮<span aria-hidden="true">（□↑）</span>，然后选择<b>添加到主屏幕</b>。',
    stepsMacSafari: "在菜单栏中选择<b>文件 → 添加到程序坞</b>。",
    stepsFirefoxAndroid: '打开菜单<span aria-hidden="true">（⋮）</span>，然后选择<b>添加到主屏幕</b>。',
    stepsFirefox:
      "在大多数系统上，桌面版 Firefox 无法安装网页应用。首次访问后，{app} 仍可在此浏览器中离线使用，" +
      "只需打开此地址即可。如需安装，请在 Chrome、Edge 或 Safari 中打开。",
    stepsChromium:
      "使用地址栏右侧的安装图标，或浏览器菜单 → <b>安装 {app}</b>（在 Android 上：<b>添加到主屏幕</b>）。" +
      "如果已经安装，请从你的应用中打开。",
    stepsInsecure: "安装和离线使用需要安全连接。请通过 <b>https://</b> 地址打开 {app}，或在本机通过 <b>localhost</b> 打开。",
    statusChecking: "正在查找最新版本…",
    statusUpdating: "正在下载新版本… 准备就绪后 {app} 将重新加载。",
    statusLatest: "你使用的是最新版本。",
    statusUnknown: "无法连接服务器查找更新的版本（是否处于离线状态？）。",
    statusNewerVersion: "有更新的版本可用：{version}。",
    statusNewerReady: "更新的版本已就绪。",
    buttonInstall: "安装",
    buttonUpdate: "更新",
    buttonUpdating: "正在更新…",
    buttonVersion: "v{version}",
    titleInstall: "安装 {app}；版本",
    titleNewer: "{app} 有更新的版本可用",
    titleInstalled: "{app} {version}：{note}",
    noteNewer: "有更新的版本可用",
    noteLatest: "这是最新版本",
    noteChecking: "正在查找更新的版本",
    noteUnknown: "无法查找更新的版本",
    updateNow: "立即更新",
    offlineUnavailable: "此连接下无法离线使用。",
    offlinePending: "正在准备离线使用…",
    offlineStatusReady: "已可在此设备上离线使用。",
    installedToast: "{app} 已安装。请从你的应用中打开；无需联网即可使用。",
    notInstalledToast: "未安装。你可以稍后通过同一个按钮安装 {app}。",
    dialogVersion: "版本",
    dialogThisIsVersion: "当前版本",
    dialogCheckAgain: "再次检查",
    dialogInstall: "安装",
    dialogInstallIntro: "安装后，{app} 会像其他应用一样在自己的窗口中打开，并且无需联网即可使用。",
    dialogInstallNow: "立即安装",
    dialogClose: "关闭",
  },
};
