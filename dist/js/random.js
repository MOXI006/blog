var posts=["posts/welcome.html","posts/why-blog.html"];function toRandomPost(){if(!posts.length)return;window.location.href=GLOBAL_CONFIG.root+posts[Math.floor(Math.random()*posts.length)];}
