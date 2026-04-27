"use strict";
// 1. Класс, описывающий одну книгу
class BookItem {
    title;
    author;
    id;
    createdAt;
    constructor(title, author) {
        this.title = title;
        this.author = author;
        // Простая генерация уникального ID на основе времени и случайного числа
        this.id = 'id_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
        this.createdAt = new Date();
    }
    getFullInfo() {
        return `Название: "${this.title}" | Автор: ${this.author} | ID: ${this.id}`;
    }
}
// 2. Класс, хранящий коллекцию книг
class BookCollection {
    books = [];
    addBook(book) {
        this.books.push(book);
    }
    getBooks() {
        return [...this.books]; // Возвращаем копию массива для безопасности
    }
    getCount() {
        return this.books.length;
    }
    isDuplicate(title, author) {
        // Сравниваем строки, приводя их к нижнему регистру
        return this.books.some(book => book.title.toLowerCase() === title.toLowerCase() &&
            book.author.toLowerCase() === author.toLowerCase());
    }
}
// 3. Класс, отвечающий за интерфейс и обработку событий
class BookAppUI {
    titleInput;
    authorInput;
    addButton;
    errorBlock;
    counterSpan;
    container;
    collection;
    constructor(collection) {
        this.collection = collection;
        // Получаем элементы страницы
        this.titleInput = document.getElementById('book-title');
        this.authorInput = document.getElementById('book-author');
        this.addButton = document.getElementById('add-button');
        this.errorBlock = document.getElementById('error-message');
        this.counterSpan = document.getElementById('book-counter');
        this.container = document.getElementById('books-container');
        // Назначаем обработчик на кнопку
        this.addButton.addEventListener('click', () => this.handleAddBook());
    }
    // Метод нормализации строк (убирает пробелы по краям и лишние пробелы внутри)
    normalizeString(str) {
        return str.trim().replace(/\s+/g, ' ');
    }
    // Метод показа/скрытия ошибки
    showError(message) {
        if (message) {
            this.errorBlock.textContent = `Ошибка: ${message}`;
        }
        else {
            this.errorBlock.textContent = '';
        }
    }
    // Главный метод добавления книги
    handleAddBook() {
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
    clearInputs() {
        this.titleInput.value = '';
        this.authorInput.value = '';
    }
    // Метод перерисовки интерфейса
    render() {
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
