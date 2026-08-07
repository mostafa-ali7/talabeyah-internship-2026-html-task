const sectionItems = document.getElementById('section-items');

interface Item {
    body:string,
    title:string
}

async function getUserData() : Promise<void> {

    if (!sectionItems) {
        console.error("sectionItems Not found");
        return;
    }

    sectionItems.innerHTML = `<div class="section-items__loader__container">
                    <div class="section-items__loader">
                        <span></span>
                    </div>
                    <div class="section-items__loader__text">
                        Loading posts...
                    </div>
                    <div class="section-items__loader__simulation">
                        <span></span>
                        <span></span>
                        <span></span>
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>`;

    try {
        // await new Promise(resolve => setTimeout(resolve, 2000)); test loader

        const res = await fetch('https://jsonplaceholder.typicode.com/posts');
        // const res = await fetch('https://jsonplaceholder.typicode.com/'); // test req error

        if (!res.ok) {
            throw new Error(`Server Error : ${res.status}`);
        }

        let users = (await res.json()) as Item[];

        users = users.slice(0, 5);
        

        sectionItems.innerHTML = ''; 


        for (let index = 0; index < users.length; index++) {
            var h3 = document.createElement('h3');
            h3.innerText = users[index].title.split(' ').slice(0, 4).join(' ');

            var p = document.createElement('p');
            p.innerText = users[index].body.split(' ').slice(0, 5).join(' ').replace(/\s+/g, ' ');

            var div = document.createElement('div');
            div.className = 'selection-items__item';

            div.appendChild(h3);
            div.appendChild(p);

            sectionItems.appendChild(div);

        }

        if(users.length === 0) {
            sectionItems.innerHTML = '<p>There are no founded items</p>';
        }
    } catch(err) {
        console.log(err);
        
        var errorTemplate = `<div class="section-items__error__container">
                    <div class="section-items__error__cart">
                        <div class="section-items__error__cart__icon">
                                <span>!</span>
                        </div>
                        <div class="section-items__error__cart__text">
                            <h3>Something went wrong</h3>
                            <p>Failed to fetch posts.</p>
                            <p>please try again.</p>
                        </div>
                    </div>
                </div>
                <div class="section-items__retry">
                    <button class="section-items__retry__button">Retry</button>
                </div>`;

        sectionItems.innerHTML = errorTemplate;
    }
}

getUserData();
