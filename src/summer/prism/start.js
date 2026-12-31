const urlId=Number(location.hash.slice(1));
changeTheme(valid(urlId)?urlId:valid(saved.theme)?saved.theme:61);
setTimeout(()=>home.classList.remove('first'),8400);
