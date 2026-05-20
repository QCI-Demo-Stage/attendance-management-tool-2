import 'dotenv/config'
import { createApp } from './app.mjs'

const port = Number(process.env.PORT ?? 3001)

const { app } = createApp()

app.listen(port, () => {
  console.log(`Auth API listening on http://localhost:${port}`)
})
