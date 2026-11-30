import http from "http"
const srv = http.createServer((req, res) => {
  res.setHeader("Set-Cookie", "__Host-test=hello; Secure; Path=/; SameSite=None; Partitioned; HttpOnly; Max-Age=3600")
  res.end("ok")
})
srv.listen(9999, () => { console.log("up") })
setTimeout(() => { srv.close(); process.exit(0) }, 15000)
