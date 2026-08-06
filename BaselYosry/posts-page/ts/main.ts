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

