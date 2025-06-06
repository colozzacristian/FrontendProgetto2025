import { defineStore } from 'pinia'
import axios from 'axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    email: localStorage.getItem('email') || null,
    name: localStorage.getItem('name') || null,
    id: localStorage.getItem('id') || null,
    surname: localStorage.getItem('surname') || null,
    role: localStorage.getItem('role') || null,
    age: localStorage.getItem('age') || null,
    student_name: localStorage.getItem('student_name') || null,
    student_surname: localStorage.getItem('student_surname') || null,
    student_id: localStorage.getItem('student_id') || null,
    classroom: localStorage.getItem('classroom') || null
  }),
  
  
  
  actions: {
    async login(credentials) {
      try {
        let requestOBJ ={
          email: credentials.email,
          password: credentials.password
        }
        console.log('Login request object:', requestOBJ)
        
        
        const response = await axios.post('http://localhost:8080/api/auth/login', requestOBJ)
 
        if (!response.data) {
          throw new Error('No data received from server')
        }

        
        const { token, email, role, userId, name, surname, age, classroom } = response.data
  
        
        if (!token || !email || !role) {
          throw new Error('Missing required authentication data')
        }
        
        this.token = token
        this.email = email
        this.role = role
        this.age = age
        this.name = name
        this.surname = surname
        this.id = userId
        
        localStorage.setItem('token', token)
        localStorage.setItem('email', email)
        localStorage.setItem('role', role)
        localStorage.setItem('age', age)
        localStorage.setItem('name', name)
        localStorage.setItem('surname', surname)
        localStorage.setItem('id', userId)
        console.log('User role:', role)
        console.log("role", this.role)
        if (['Student', 'Adult_Student'].includes(role)) {
          console.log('User is a student or adult student, setting student details')
          this.student_name = name
          this.student_surname = surname
          this.student_id = userId
          this.classroom = classroom

          localStorage.setItem('student_name', name)
          localStorage.setItem('student_surname', surname)
          localStorage.setItem('student_id', userId)
        }
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

        return response.data
      } catch (error) {
        console.error('Login error:', error)
        if (error.response?.data) {
          throw error.response.data
        }
        throw error.message || 'Login failed'
      }

      
    },
    
    logout() {
      this.token = null
      this.email = null
      this.role = null
      this.age = null
      this.student_name = null
      this.student_surname = null
      this.student_id = null
      
      localStorage.removeItem('token')
      localStorage.removeItem('email')
      localStorage.removeItem('role')
      localStorage.removeItem('age')
      localStorage.removeItem('student_name')
      localStorage.removeItem('student_surname')
      localStorage.removeItem('student_id')

      
      delete axios.defaults.headers.common['Authorization']
    },

    selectStudent(id,name,surname,classroom) {
      try {
        this.student_id = id
        this.student_name = name
        this.student_surname = surname
        this.classroom = classroom
        
        localStorage.setItem('student_id', id)
        localStorage.setItem('student_name', name)
        localStorage.setItem('student_surname', surname)
        localStorage.setItem('classroom', classroom)
      } catch (error) {
        console.error('Select student error:', error)
        throw error.message || 'Failed to select student'
      }

    },
    deselectStudent() {
      this.stiudent_id = null
      this.student_name = null
      this.student_surname = null
      
      localStorage.removeItem('student_id')
      localStorage.removeItem('student_name')
      localStorage.removeItem('student_surname')
    },
    initializeAuth() {
      if (this.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
      }
    }
  }
})