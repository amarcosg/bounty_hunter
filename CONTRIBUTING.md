# 🤝 Contributing to BugBounty

¡Gracias por tu interés en contribuir! Este documento te guiará a través del proceso.

## Código de Conducta

- Sé respetuoso y profesional
- Acepta críticas constructivas
- Enfócate en lo mejor para el proyecto
- Muestra empatía hacia otros contribuyentes

## ¿Cómo puedo contribuir?

### Reportar Bugs

Si encuentras un bug, por favor crea un issue con:

1. **Título claro y descriptivo**
2. **Pasos para reproducir**
3. **Comportamiento esperado vs actual**
4. **Screenshots o videos** (si aplica)
5. **Ambiente**: OS, versión de Chrome, etc.

### Sugerir Mejoras

Para nuevas características o mejoras:

1. **Verifica que no exista un issue similar**
2. **Describe el problema que resuelve**
3. **Propón una solución**
4. **Considera alternativas**

### Pull Requests

1. **Fork el repositorio**
2. **Crea una branch** desde `main`:
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Haz tus cambios**
4. **Sigue las guías de estilo** (ver abajo)
5. **Escribe tests** si aplica
6. **Actualiza documentación** si es necesario
7. **Commit con mensaje descriptivo**:
   ```bash
   git commit -m "feat: add amazing feature"
   ```
8. **Push a tu fork**:
   ```bash
   git push origin feature/amazing-feature
   ```
9. **Abre un Pull Request**

## Guías de Estilo

### TypeScript/React

- Usa **TypeScript** para type safety
- Componentes funcionales con **hooks**
- Nombres de componentes en **PascalCase**
- Props interfaces con sufijo **Props**
- No usar `any`, usa tipos específicos

```typescript
// ✅ Bueno
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ label, onClick, disabled }) => {
  return <button onClick={onClick} disabled={disabled}>{label}</button>;
};

// ❌ Malo
export const Button = (props: any) => {
  return <button>{props.label}</button>;
};
```

### Python/FastAPI

- Sigue **PEP 8**
- Usa **type hints**
- Docstrings para funciones públicas
- Nombres descriptivos

```python
# ✅ Bueno
async def get_bounty_by_id(bounty_id: str, db: Session) -> Bounty:
    """
    Get a bounty by its ID.

    Args:
        bounty_id: The UUID of the bounty
        db: Database session

    Returns:
        Bounty object if found

    Raises:
        HTTPException: If bounty not found
    """
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")
    return bounty

# ❌ Malo
def get(id, d):
    b = d.query(Bounty).filter(Bounty.id == id).first()
    return b
```

### Git Commits

Usa [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add capture screenshot feature
fix: resolve bounty assignment bug
docs: update API documentation
style: format code with prettier
refactor: simplify bounty store logic
test: add tests for solution submission
chore: update dependencies
```

### Code Review

Al revisar PRs, considera:

- **Funcionalidad**: ¿Hace lo que dice?
- **Tests**: ¿Está probado?
- **Performance**: ¿Es eficiente?
- **Seguridad**: ¿Hay vulnerabilidades?
- **Legibilidad**: ¿Es fácil de entender?
- **Documentación**: ¿Está documentado?

## Estructura de Branches

```
main          → Producción estable
develop       → Desarrollo activo
feature/*     → Nuevas características
bugfix/*      → Corrección de bugs
hotfix/*      → Fixes urgentes para producción
release/*     → Preparación de releases
```

## Testing

### Frontend

```bash
cd extension
npm test                    # Run all tests
npm test -- --watch         # Watch mode
npm test -- --coverage      # With coverage
```

### Backend

```bash
cd backend
pytest                      # Run all tests
pytest -v                   # Verbose
pytest --cov=.             # With coverage
pytest tests/test_bounties.py  # Specific file
```

## Versionado

Seguimos [Semantic Versioning](https://semver.org/):

- **MAJOR**: Cambios incompatibles en API
- **MINOR**: Nueva funcionalidad compatible
- **PATCH**: Bug fixes compatibles

Ejemplo: `1.2.3`

## Release Process

1. Crear branch `release/vX.Y.Z`
2. Actualizar version en `package.json` y `pyproject.toml`
3. Actualizar `CHANGELOG.md`
4. Crear PR a `main`
5. Merge y crear tag: `git tag vX.Y.Z`
6. Push tag: `git push origin vX.Y.Z`
7. GitHub Actions construye y publica

## Debugging

### Extension

1. Chrome → `chrome://extensions`
2. Click en "Inspeccionar" en BugBounty
3. Abre DevTools del popup
4. Para background: "Service Worker" → "inspeccionar"

### Backend

1. Agregar breakpoints con `import pdb; pdb.set_trace()`
2. O usar debugger de VSCode:

```json
{
  "type": "python",
  "request": "launch",
  "module": "uvicorn",
  "args": ["main:app", "--reload"],
  "jinja": true
}
```

## Recursos

- [React Docs](https://react.dev/)
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [SQLAlchemy Docs](https://docs.sqlalchemy.org/)

## Licencia

Al contribuir, aceptas que tus contribuciones sean licenciadas bajo MIT License.

## Preguntas?

No dudes en:
- Abrir un issue con la etiqueta `question`
- Unirte a nuestro Slack/Discord (si aplica)
- Contactar a los maintainers

¡Gracias por contribuir! 🎉
