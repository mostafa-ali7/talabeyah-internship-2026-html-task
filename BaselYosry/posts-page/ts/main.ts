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
    container.textContent = "Loading posts...";
}

function renderError(container: HTMLElement): void {
    container.textContent = "Failed to load posts.";
}
