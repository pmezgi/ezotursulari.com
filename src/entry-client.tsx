import './styles.css'
import { hydrateRoot } from 'react-dom/client'
import { App } from './app.tsx'
import type { AppProps } from './lib/types.ts'

const root = document.getElementById('root')
const data = document.getElementById('data')?.textContent
if (root && data) hydrateRoot(root, <App {...(JSON.parse(data) as AppProps)} />)
