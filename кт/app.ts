// 1. Класс, описывающий одну книгу
class BookItem {
    public readonly id: string;
    public readonly createdAt: Date;

    constructor(public title: string, public author: string) {
        // Простая генерация уникального ID на основе времени и случайного числа
        this.id = 'id_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
        this.createdAt = new Date();
    }

    public getFullInfo(): string {
        return `Название: "${this.title}" | Автор: ${this.author} | ID: ${this.id}`;
    }
}

// 2. Класс, хранящий коллекцию книг
class BookCollection {
    private books: BookItem[] = [];

    public addBook(book: BookItem): void {
        this.books.push(book);
    }

    public getBooks(): BookItem[] {
        return [...this.books]; // Возвращаем копию массива для безопасности
    }

    public getCount(): number {
        return this.books.length;
    }

    public isDuplicate(title: string, author: string): boolean {
        // Сравниваем строки, приводя их к нижнему регистру
        return this.books.some(
            book => book.title.toLowerCase() === title.toLowerCase() &&
                    book.author.toLowerCase() === author.toLowerCase()
        );
    }
}

// 3. Класс, отвечающий за интерфейс и обработку событий
class BookAppUI {
    private titleInput: HTMLInputElement;
    private authorInput: HTMLInputElement;
    private addButton: HTMLButtonElement;
    private errorBlock: HTMLDivElement;
    private counterSpan: HTMLSpanElement;
    private container: HTMLDivElement;

    private collection: BookCollection;

    constructor(collection: BookCollection) {
        this.collection = collection;

        // Получаем элементы страницы
        this.titleInput = document.getElementById('book-title') as HTMLInputElement;
        this.authorInput = document.getElementById('book-author') as HTMLInputElement;
        this.addButton = document.getElementById('add-button') as HTMLButtonElement;
        this.errorBlock = document.getElementById('error-message') as HTMLDivElement;
        this.counterSpan = document.getElementById('book-counter') as HTMLSpanElement;
        this.container = document.getElementById('books-container') as HTMLDivElement;

        // Назначаем обработчик на кнопку
        this.addButton.addEventListener('click', () => this.handleAddBook());
    }

    // Метод нормализации строк (убирает пробелы по краям и лишние пробелы внутри)
    private normalizeString(str: string): string {
        return str.trim().replace(/\s+/g, ' ');
    }

    // Метод показа/скрытия ошибки
    private showError(message: string): void {
        if (message) {
            this.errorBlock.textContent = `Ошибка: ${message}`;
        } else {
            this.errorBlock.textContent = '';
        }
    }

    // Главный метод добавления книги
    private handleAddBook(): void {
        this.showError(''); // Очищаем старые ошибки

        const rawTitle = this.titleInput.value;
        const rawAuthor = this.authorInput.value;

        const normalizedTitle = this.normalizeString(rawTitle);
        const normalizedAuthor = this.normalizeString(rawAuthor);

        // Проверка на пустые поля
        if (!normalizedTitle || !normalizedAuthor) {
            this.showError('Поля названия и автора не могут быть пустыми.');
            return;
        }

        // Проверка на дубликаты
        if (this.collection.isDuplicate(normalizedTitle, normalizedAuthor)) {
            this.showError('Такая книга уже есть в списке.');
            return;
        }

        // Создаем и добавляем книгу
        const newBook = new BookItem(normalizedTitle, normalizedAuthor);
        this.collection.addBook(newBook);

        // Очищаем инпуты и перерисовываем UI
        this.clearInputs();
        this.render();
    }

    private clearInputs(): void {
        this.titleInput.value = '';
        this.authorInput.value = '';
    }

    // Метод перерисовки интерфейса
    private render(): void {
        // Обновляем счетчик
        this.counterSpan.textContent = this.collection.getCount().toString();

        // Очищаем старый список
        this.container.innerHTML = '';

        // Отрисовываем актуальный список книг
        const books = this.collection.getBooks();
        books.forEach(book => {
            const card = document.createElement('div');
            
            const infoText = document.createElement('p');
            infoText.textContent = book.getFullInfo();
            
            // Разделитель между карточками вместо CSS
            const divider = document.createElement('hr');

            card.appendChild(infoText);
            card.appendChild(divider);
            this.container.appendChild(card);
        });
    }
}

// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    const bookCollection = new BookCollection();
    new BookAppUI(bookCollection);
});