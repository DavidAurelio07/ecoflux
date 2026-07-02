
const jsonServer = require('json-server')
const server = jsonServer.create()
const router = jsonServer.router('./db/db.json')
  
// Para permitir que os dados sejam alterados, altere a linha abaixo
// colocando o atributo readOnly como false.
const middlewares = jsonServer.defaults({ static: './public', noCors: true })
server.use(middlewares)
server.use(router)


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`JSON Server rodando na porta ${PORT}`)
})