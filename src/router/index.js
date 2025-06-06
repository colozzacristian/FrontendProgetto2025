import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth';


import LoginView from '../views/LoginView.vue';
import Logout from '../Logout.vue';

import StudentHomeView from '../views/Student/HomeView.vue';
import StudentVotiView from '../views/Student/VotiView.vue';
import StudentAssenzeView from '../views/Student/AssenzeView.vue';
import StudentiFrame from '../views/Student/Frame.vue';
import StudenteCalendario from '../views/Student/CalendarioView.vue';


import ProfessoriFrame from '../views/Teacher/Frame.vue';
import ProfessoreCalendario from '../views/Teacher/CalendarioView.vue';
import ProfessorHomeView from '../views/Teacher/HomeView.vue';
import ProfessorClassroomView from '../views/Teacher/SelezioneClasse.vue';
import ProfessoStudentView from '../views/Teacher/SelezioneStudente.vue';
import ProfessorVotiView from '../views/Teacher/VotiView.vue';
import ProfessorAssenzeView from '../views/Teacher/AssenzeView.vue';

import TutorSelezioneStudente from '../views/Tutor/SelezioneStudenteView.vue';


const routes = [
    {
        path: '/',
        name: 'home',
        component: () => import('../views/HomeView.vue')
    },
    {
        path: '/login',
        name: 'login',
        component: LoginView
    },
    {
        path: '/logout',
        name: 'logout',
        component: Logout
    },
    {
        path: '/studenti',
        name: 'studenti',
        component: StudentiFrame,
        meta: { requiresAuth: true, requiresRole: ['Student', 'Tutor','Adult_Student'] },
        children: [
            {
                path: 'home',
                name: 'homeStudente',
                component: StudentHomeView
            },
            {
                path: 'voti',
                name: 'votiStudente',
                component: StudentVotiView
            },
            {
                path: 'assenze',
                name: 'assenzeStudente',
                component: StudentAssenzeView
            },
            {
                path: 'calendario',
                name: 'calendarioStudente',
                component: StudenteCalendario
            }
        ]
    },
    {
        path: '/tutor',
        name: 'tutor',
        meta: { requiresAuth: true, requiresRole: 'Tutor' },
        children: [
            {
                path: 'selezione_studente',
                name: 'selezioneStudente',
                component: TutorSelezioneStudente
            }
        ]
    },
    {
        path: '/professori',
        name: 'professori',
        component: ProfessoriFrame,
        meta: { requiresAuth: true, requiresRole: 'Teacher' },
        children: [
            {
                path: 'home',
                name: 'homeProfessore',
                component: ProfessorHomeView
            },
            {
                path: 'selezione_classi',
                name: 'selezioneClasseProfessore',
                component: ProfessorClassroomView
            },
            {
                path: 'selezione_studenti',
                name: 'selezioneStudenteProfessore',
                component: ProfessoStudentView


            },
            {
                path: 'voti',
                name: 'votiProfessore',
                component: ProfessorVotiView
            },
            {
                path: 'assenze/studente',
                name: 'appelloProfessore',
                component: ProfessorAssenzeView
            },
            {
                path: 'calendario',
                name: 'calendarioProfessore',
                component: ProfessoreCalendario
            }
        ]
    },
];

const router = createRouter({
    history: createWebHistory('/'),
    routes
})


router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()
    const isAuthenticated = authStore.token !== null
    const userRole = authStore.role


    if (to.meta.requiresAuth && !isAuthenticated) {
        console.log('User is not authenticated, redirecting to login')
        next('/login')
        return
    }

    if (to.meta.requiresRole && isAuthenticated) {
        const requiredRoles = Array.isArray(to.meta.requiresRole) 
            ? to.meta.requiresRole 
            : [to.meta.requiresRole]
        
        if (!requiredRoles.includes(userRole)) {
            if (userRole === 'Teacher') {
                next('/professori/home')
            } else if (['Student', 'Tutor', 'Adult_Student'].includes(userRole)) {
                next('/studenti/home')
            } else {
                next('/login')
            }
            return
        }
    }

    next()
})

export default router