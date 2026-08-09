function getSectionItems(): HTMLElement {
    const sectionItems = document.getElementById('section-items');

    if (!sectionItems) {
        throw new Error('section-items element not found');
    }

    return sectionItems;
}
interface Post {
    body:string,
    title:string
}

function setCardLoader() : void {
    getSectionItems().innerHTML = `<div class="section-items__loader__container">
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
}

function dispalyError() : void {
    let errorTemplate = `<div class="section-items__error__container">
                    <div class="section-items__error__card">
                        <div class="section-items__error__card__icon">
                                <span>!</span>
                        </div>
                        <div class="section-items__error__card__text">
                            <h3>Something went wrong</h3>
                            <p>Failed to fetch posts.</p>
                            <p>please try again.</p>
                        </div>
                    </div>
                </div>
                <div class="section-items__retry">
                    <button class="section-items__retry__button">Retry</button>
                </div>`;

    getSectionItems().innerHTML = errorTemplate;
}

function titleFormatting(title:string) : string {
    return title.split(' ').slice(0, 4).join(' ');
}

function bodyFormatting(body:string) : string {
    return body.split(' ').slice(0, 5).join(' ').replace(/\s+/g, ' ');
}

function appendPostsToCard(postItem:Post) : void{
    let h3 = document.createElement('h3');
    h3.innerText = titleFormatting(postItem.title);

    let p = document.createElement('p');
    p.innerText = bodyFormatting(postItem.body);

    let div = document.createElement('div');
    div.className = 'selection-items__item';

    div.appendChild(h3);
    div.appendChild(p);

    getSectionItems().appendChild(div);
}

async function getUserData() : Promise<void> {

    setCardLoader();

    try {

        const res = await fetch('https://jsonplaceholder.typicode.com/posts');

        if (!res.ok) {
            throw new Error(`Server Error : ${res.status}`);
        }

        let users = (await res.json()) as Post[];

        users = users.slice(0, 5);
        

        getSectionItems().innerHTML = ''; 


        for (let index = 0; index < users.length; index++) {
            appendPostsToCard(users[index]);
        }

        if(users.length === 0) {
            getSectionItems().innerHTML = '<p>There are no founded items</p>';
        }
    } catch(err) {
        console.log(err);
        
        dispalyError();
    }
}

getUserData();
