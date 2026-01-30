
const bodyParser = require("body-parser");
const express = require("express");
const path = require ("path");
const mongoose = require('mongoose')


const app = express();

const Posts = require('./Post.js')

mongoose.connect('mongodb+srv://root:root@cluster0.ud54xz5.mongodb.net/ErickNews?retryWrites=true&w=majority&appName=Cluster0').then(()=>{
    console.log('conectado com Sucesso!');
}).catch((err) =>{
    console.log("Erro " + err.message);
})

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({
    extended: true
}));


app.engine('html',require('ejs').renderFile);
app.set('view engine', 'html');
app.use('/public', express.static(path.join(__dirname, 'public')));
app.set('views', path.join(__dirname, '/views'));

// let tarefas = ["Trabahar","Estudar","jantar"];

app.get("/", async (req,res) => {
    // console.log(req.query);
    try{
    if(req.query.busca == null){
        const Postes = await Posts.find({}).sort({'_id':-1});
        // console.log(posts[0]);
        const posts = Postes.map(function(val){

            return{ 
                titulo: val.titulo,
                imagem: val.imagem,
                categoria: val.categoria,
                conteudo: val.conteudo,
                descricaoCurta: val.conteudo.substring(0,50),
                slug: val.slug,
}
})
        const maisVistos = await Posts.find({}).sort({views:-1}).limit(3);
            // console.log(posts[0]);
            const postsTop = maisVistos.map(function(val){

                return{ titulo: val.titulo,
                    imagem: val.imagem,
                    categoria: val.categoria,
                    conteudo: val.conteudo,
                    descricaoCurta: val.conteudo.substring(0,50),
                    slug: val.slug,
                    views: val.views,
}
})
        res.render('index',{posts:posts, postsTop:postsTop});
    }
    else{
        Posts.find({titulo: new RegExp(req.query.busca, 'i')}).then((resultado) =>{
        const posts = resultado.map(function(val){

            return{ 
                titulo: val.titulo,
                imagem: val.imagem,
                categoria: val.categoria,
                conteudo: val.conteudo,
                descricaoCurta: val.conteudo.substring(0,50),
                slug: val.slug,
}
})
     
        res.render('busca',{posts:posts,contagem:posts.length})
    })

 }} catch(err) {
    console.log('Ocorreu um erro ' + err)
    res.status(500).send('Erro ao buscar Post');
}
})

app.get('/:slug',async(req,res) => {
            
      try {    
        const slug = req.params.slug;

                const posts = await Posts.findOneAndUpdate(
                {slug: req.params.slug},
                {$inc : {views: 1}},
                {new: true},
                )
                 if(!posts){
                res.redirect('/');
            }
                console.log(posts);
            // Mais lidas atualizar conforme o numeri de vusualizações
            const maisVistos = await Posts.find({}).sort({views:-1}).limit(3);
            const postsTop = maisVistos.map(function(val){

            return{ titulo: val.titulo,
                imagem: val.imagem,
                categoria: val.categoria,
                conteudo: val.conteudo,
                descricaoCurta: val.conteudo.substring(0,50),
                slug: val.slug,
                views: val.views,
}
})
                res.render('single',{noticia: posts, postsTop:postsTop});
                
        }
        catch(err){
            console.log('Ocorreu um erro ' + err)

        }
    // res.send(req.params.slug);
    
    })
// app.get('/deletar/:id',(req,res) => {
//     tarefas = tarefas.filter(function(val,index){
//         if(index != req.params.id){
//             return val;
//         }
//     })
//     res.render('index',{tarefaslist:tarefas});
// })

// app.post('/',(req,res) => {
//     tarefas.push(req.body.tarefa);
//     res.render('index',{tarefaslist:tarefas});
// })
app.listen(5000,()=>{
    console.log("Server rodando");
})