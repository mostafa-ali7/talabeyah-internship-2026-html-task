"use strict";
const postsAreaBody = document.getElementById("posts-area__body");
viewPosts();
function viewPosts() {
    getPosts()
        .then((posts) => {
        postsAreaBody.innerHTML = "";
        posts = posts;
        posts?.forEach((post) => {
            postsAreaBody.innerHTML += `<article class="post">
                <h2 class="post__title">${post.title}</h2>
                <p class="post__body">${post.body}</p>
                <hr class="post__breakline">
                </article>`;
        });
    })
        .catch(() => {
        postsAreaBody.innerHTML = ` <article class="post post__failure">
                                    <div class="post__left-content"><img class="post__danger-icon" src="images/179386.png"></div>
                                    <div class="post__right-content">
                                        <h2 class="post__title">Something went wrong</h2>
                                        <p>${"Failed to fetch Posts."}</p>
                                        <p>${"Please try again."}</p>
                                    </div>
                                </article>
                                <button id="retry-btn">Retry</button>
                                `;
        const retryBtn = document.getElementById("retry-btn");
        retryBtn.addEventListener('click', () => {
            postsAreaBody.innerHTML = ` <div class="loading">
                                            <div class="loader"></div>
                                            <p>Loading posts ...</p>
                                        </div>`;
            viewPosts();
        });
    });
}
async function getPosts() {
    try {
        const response = await fetch("https://jsonplaceholder.typicode.com/posts", { method: "GET" });
        const data = await response.json();
        const posts = data;
        return posts;
    }
    catch (error) {
        throw new Error(error);
    }
}
