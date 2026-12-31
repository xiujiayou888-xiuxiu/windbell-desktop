const urlId=Number(location.hash.slice(1));
changeTheme(valid(urlId)?urlId:valid(saved.theme)?saved.theme:31);
setTimeout(()=>home.classList.remove('first'),8400);
