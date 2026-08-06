interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

const postsContainer = document.querySelector<HTMLElement>(".posts-page__content");

if (!postsContainer) {
    throw new Error("Posts container not found.");
}

function renderLoading(container: HTMLElement): void {
    const loadingText = document.createElement("p");
    loadingText.className = "posts-page__status";
    loadingText.textContent = "Loading posts...";

    container.innerHTML = "";
    container.appendChild(loadingText);
}

function renderError(container: HTMLElement): void {
    const errorText = document.createElement("p");
    errorText.className = "posts-page__status posts-page__status--error";
    errorText.textContent = "Failed to load posts.";

    container.innerHTML = "";
    container.appendChild(errorText);
}

function renderPosts(container: HTMLElement, posts: Post[]): void {
    container.innerHTML = "";

    for (const post of posts) {
        const postArticle = document.createElement("article");
        postArticle.className = "posts-page__post-card";

        const postTitle = document.createElement("h2");
        postTitle.className = "posts-page__post-title";
        postTitle.textContent = post.title;

        const postBody = document.createElement("p");
        postBody.className = "posts-page__post-body";
        postBody.textContent = post.body;

        postArticle.append(postTitle, postBody);
        container.appendChild(postArticle);
    }
}

async function loadPosts(container: HTMLElement): Promise<void> {
    renderLoading(container);

    try {
        const response = await fetch("https://jsonplaceholder.typicode.com/posts");

        if (!response.ok) {
            throw new Error("Network response was not successful.");
        }

        const posts: Post[] = await response.json();
        renderPosts(container, posts);
    } catch (error) {
        renderError(container);
        console.error(error);
    }
}

void loadPosts(postsContainer);