import { connectAuthEmulator } from 'firebase/auth'
import { firebaseAuth } from '../src/config/firebase'

const auth = firebaseAuth()
if (auth.app.options.projectId !== 'demo-fintrack') throw new Error('Cần dùng dự án kiểm thử.')
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
void import('../src/main')
