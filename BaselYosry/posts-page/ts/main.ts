interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

const POSTS_API_URL = "https://jsonplaceholder.typicode.com/posts";
const postsContainer = document.querySelector<HTMLElement>(".posts-page__content");

if (!postsContainer) {
    throw new Error("Posts container not found.");
}

function renderLoading(container: HTMLElement): void {
    const loadingState = document.createElement("div");
    loadingState.className = "posts-page__loading";

    const spinner = document.createElement("div");
    spinner.className = "posts-page__spinner";
    spinner.setAttribute("aria-hidden", "true");

    const loadingText = document.createElement("p");
    loadingText.className = "posts-page__loading-text";
    loadingText.textContent = "Loading posts...";

    const skeletonList = document.createElement("div");
    skeletonList.className = "posts-page__skeleton-list";

    for (let i = 0; i < 4; i++) {
        const skeletonLine = document.createElement("div");
        skeletonLine.className = "posts-page__skeleton-line";
        skeletonList.appendChild(skeletonLine);
    }

    loadingState.append(spinner, loadingText, skeletonList);

    container.innerHTML = "";
    container.appendChild(loadingState);
}

function renderError(container: HTMLElement): void {
    const errorState = document.createElement("div");
    errorState.className = "posts-page__error-state";

    const errorCard = document.createElement("div");
    errorCard.className = "posts-page__error-card";
    errorCard.setAttribute("role", "alert");

    const errorTitle = document.createElement("p");
    errorTitle.className = "posts-page__error-title";
    errorTitle.textContent = "Something went wrong";

    const errorMessage = document.createElement("p");
    errorMessage.className = "posts-page__error-message";
    errorMessage.textContent = "Failed to fetch posts. Please try again.";

    errorCard.append(errorTitle, errorMessage);

    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className = "posts-page__retry-button";
    retryButton.textContent = "Retry";
    retryButton.addEventListener("click", () => {
        void loadPosts(container);
    });

    container.innerHTML = "";
    errorState.append(errorCard, retryButton);
    container.appendChild(errorState);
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
        const response = await fetch(POSTS_API_URL);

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