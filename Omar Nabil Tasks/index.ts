const sectionItems = document.getElementById('section-items');

interface Item {
    body:string,
    title:string
}

// fetch('https://jsonplaceholder.typicode.com/posts').then(res => {
//     if (!res.ok) {
//       throw new Error(` Server Error : ${res.status}`);
//     }
//     return res.json() as Promise<Item[]>;
// }).then(users => {
//     console.log(users);
//     users = users.slice(0, 5);
    
//     for (let index = 0; index < users.length; index++) {
//         console.log(users[index]);
//         var h3 = document.createElement('h3');
//         h3.innerText = users[index].title;
        
//         var p = document.createElement('p');
//         p.innerText = users[index].body;
        
//         var div = document.createElement('div');
//         div.className = 'selection-items__item';

//         div.appendChild(h3);
//         div.appendChild(p);

//         if (sectionItems) {
//             sectionItems.appendChild(div);
//         }
//     }
// }).catch(() => {
//     var error = `<div class="section-items__error__container">
//                         <div class="section-items__error__cart">
//                             <div class="section-items__error__cart__icon">
//                                   <span>!</span>
//                             </div>
//                             <div class="section-items__error__cart__text">
//                                 <h3>Something went wrong</h3>
//                                 <p>Failed to fetch posts.</p>
//                                 <p>please try again.</p>
//                             </div>
//                         </div>
//                     </div>
//                     <div class="section-items__retry">
//                         <button class="section-items__retry__button">Retry</button>
//                     </div>`;
//     if (sectionItems) {
//         sectionItems.innerHTML += error;
//     }
// })