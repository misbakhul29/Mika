# Contributing to Mika Chatbot

Terima kasih atas minat Anda untuk berkontribusi pada Mika Chatbot! 🎉

## Bagaimana Berkontribusi?

### Reporting Bugs

Jika Anda menemukan bug:
1. Check apakah bug sudah dilaporkan di Issues
2. Jika belum, buat Issue baru dengan template:
   - Deskripsi bug
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots (jika ada)
   - Environment (OS, browser, Node version, etc.)

### Suggesting Features

Punya ide fitur baru?
1. Buat Issue dengan label "enhancement"
2. Jelaskan:
   - Use case
   - Benefit untuk users
   - Possible implementation (optional)

### Pull Requests

1. **Fork** repository
2. **Create branch** untuk fitur/fix Anda:
   ```bash
   git checkout -b feature/nama-fitur
   ```
3. **Make changes**:
   - Write clean, readable code
   - Follow existing code style
   - Add comments untuk logic yang kompleks
4. **Test** changes Anda
5. **Commit** dengan pesan yang jelas:
   ```bash
   git commit -m "feat: add new feature X"
   git commit -m "fix: resolve issue with Y"
   ```
6. **Push** ke fork Anda:
   ```bash
   git push origin feature/nama-fitur
   ```
7. **Create Pull Request** dengan deskripsi:
   - What changed
   - Why it's needed
   - How to test

## Code Style

### JavaScript
- Use ES6+ features
- Use meaningful variable names
- Add JSDoc comments for functions
- Keep functions small and focused

### React Components
- Use functional components with hooks
- Keep components small and reusable
- Props destructuring
- Use proper PropTypes or TypeScript

### CSS
- Use semantic class names
- Follow BEM naming if applicable
- Keep styles modular

## Commit Message Convention

Format: `type: description`

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

Examples:
```
feat: add conversation export feature
fix: resolve CORS issue in widget
docs: update setup guide
refactor: improve database query performance
```

## Testing

Before submitting PR:
- Test all functionality manually
- Verify no console errors
- Test on different browsers (if UI change)
- Check mobile responsiveness (if UI change)

## Development Setup

See [SETUP.md](./SETUP.md) for detailed setup instructions.

## Questions?

Feel free to ask questions by creating an Issue!

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for making Mika Chatbot better! ❤️
