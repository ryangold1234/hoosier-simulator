// Local QA only. Serve two independent builds without combining their code or saves.
import { preview } from 'vite'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

for (const [root, port] of [[process.cwd(),4300],[process.argv[2],4301]]) {
  if (!root) continue
  const entry = resolve(root,'dist/index.html')
  const server = await preview({
    root:resolve(root), configFile:false,
    preview:{host:'127.0.0.1',port,strictPort:true},
    plugins:[{
      name:'walk-review',
      configurePreviewServer(server) {
        server.middlewares.use(async (req,res,next) => {
          if (req.url === '/') {
            res.writeHead(302,{Location:'/review?study&gpu=gl'})
            return res.end()
          }
          if (req.url?.split('?')[0] !== '/review') return next()
          const page = await readFile(entry,'utf8')
          const code = await readFile(new URL('./review-browser.js',import.meta.url),'utf8')
          res.setHeader('Content-Type','text/html; charset=utf-8')
          res.setHeader('Cache-Control','no-store')
          res.end(page.replace('</body>',()=>'<script type="module">'+code+'</script></body>'))
        })
      },
    }],
  })
  server.printUrls()
}
