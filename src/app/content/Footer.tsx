import styles from "@/app/content/content.module.css";

export default function Footer() {
    return (
        <footer class={styles.footer}>
            Project made with ❤️ by{" "}
            <a href="https://dylanyeowf.pages.dev" target="_blank" rel="noopener noreferrer">
                Dylan
            </a>
        </footer>
    );
}
