interface Item {
    body:string,
    title:string
}

fetch('https://jsonplaceholder.typicode.com/posts').then(res => {
    if (!res.ok) {
      throw new Error(` Server Error : ${res.status}`);
    }
    return res.json() as Promise<Item[]>;
}).then(users => {
    console.log(users);
    users = users.slice(0, 5);
    var sectionItems = document.getElementById('section-items');
    for (let index = 0; index < users.length; index++) {
        console.log(users[index]);
        var h3 = document.createElement('h3');
        h3.innerText = users[index].title;
        
        var p = document.createElement('p');
        p.innerText = users[index].body;
        
        var div = document.createElement('div');
        div.className = 'selection-items__item';

        div.appendChild(h3);
        div.appendChild(p);

        sectionItems?.appendChild(div);
    }
}).catch((err) => {
    console.log('Error while fetching data ', err);
})

// getUsers().then(users => {
    // users = users.splice(0, 5);
    // var sectionItems = document.getElementById('section-items');
    // for (let index = 0; index < users.length; index++) {
    //     console.log(users[index]);
    //     var h3 = document.createElement('h3');
    //     h3.innerText = users[index].title;
        
    //     var p = document.createElement('p');
    //     p.innerText = users[index].body;
        
    //     var div = document.createElement('div');
    //     div.className = 'selection-items__item';

    //     div.appendChild(h3);
    //     div.appendChild(p);

    //     sectionItems?.appendChild(div);
    // }
// }).catch((err) => {
//     console.log(err);
    
// })