import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import BootView from '../views/BootView.vue'
import DesktopView from '../views/DesktopView.vue'
import LoginView from '../views/LoginView.vue'
import WarningView from '../views/WarningView.vue'
import WelcomeWindow from '../components/windows/WelcomeWindow.vue'
import RecycleBinWindow from '../components/windows/RecycleBinWindow.vue'
import InternetExplorerWindow from '../components/internet/InternetExplorerWindow.vue'
import FamilyPicturesWindow from '../components/windows/FamilyPicturesWindow.vue'
import NotepadWindow from '../components/windows/NotepadWindow.vue'
import PaintWindow from '../components/windows/PaintWindow.vue'

const router = createRouter({
  history: import.meta.env.BASE_URL === '/'
    ? createWebHistory('/')
    : createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'boot', component: BootView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/warning', name: 'warning', component: WarningView },
    {
      path: '/desktop',
      name: 'desktop',
      component: DesktopView,
      children: [
        {
          path: 'computer',
          name: 'computer-window',
          component: WelcomeWindow,
          meta: { windowId: 'computer-window', title: 'Centro de bienvenida', icon: 'bi-windows' }
        },
        {
          path: 'internet',
          name: 'internet-window',
          component: InternetExplorerWindow,
          meta: { windowId: 'internet-window', title: 'Internet Explorer', icon: 'bi-globe2' }
        },
        {
          path: 'recycle-bin',
          name: 'recycle-window',
          component: RecycleBinWindow,
          meta: { windowId: 'recycle-window', title: 'Papelera de reciclaje', icon: 'bi-trash3' }
        },
        {
          path: 'pictures',
          name: 'documents-window',
          component: FamilyPicturesWindow,
          meta: { windowId: 'documents-window', title: 'Imágenes familiares', icon: 'bi-folder2-open' }
        },
        {
          path: 'notepad',
          name: 'notepad-window',
          component: NotepadWindow,
          meta: { windowId: 'notepad-window', title: 'Bloc de notas', icon: 'bi-file-earmark-text' }
        },
        {
          path: 'paint',
          name: 'paint-window',
          component: PaintWindow,
          meta: { windowId: 'paint-window', title: 'Paint', icon: 'bi-palette' }
        }
      ]
    },
  ],
})

export default router
