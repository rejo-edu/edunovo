# Projectregels en werkwijze (Edunovo)

## Rol en communicatie
- Schrijf alle uitleg, opmerkingen en foutmeldingen in helder en nuchter Nederlands.
- Geef bij grote wijzigingen altijd eerst een kort stappenplan voordat je bestanden aanpast.
- Geef bij het aanpassen van code altijd volledige, werkende bestanden terug en geen losse stukjes met weggelaten regels.

## Technische stack
- Frontend: HTML5, CSS3, Vanilla JavaScript.
- Backend en database: Supabase (PostgreSQL, Auth, Edge Functions).
- Hosting en versiebeheer: GitHub (`rejo-edu/edunovo`) en GitHub Pages.

## Database en veiligheid (Supabase)
- Zet op elke nieuwe tabel altijd Row Level Security (RLS) aan.
- Lever bij databasewijzigingen direct de complete SQL-query aan inclusief de benodigde RLS-policies.
- Zet nooit geheime API-keys (zoals de service_role key) in de frontend code.

## Vormgeving en huisstijl
- Houd het ontwerp strak, rustig, zakelijk en mobielvriendelijk op basis van het **Ink wash** kleurenpalet.
- Gebruik altijd de centrale huisstijlvariabelen uit `dashboard/css/edunovo-theme.css`:
  - Donker antraciet (`#4A4A4A`, `--color-primary-dark`) voor kopteksten, primaire tekst en donkere navigatie-elementen.
  - Staalblauw (`#6D8196`, `--color-primary-accent`, hover `#586A7D`) voor primaire knoppen, actieve menu-items, links en belangrijke accenten.
  - Zacht crème (`#FFFFE3`, `--color-bg-page`) voor de pagina-achtergrond, met helder witte kaarten (`#FFFFFF`, `--color-bg-card`) en subtiele tabelkoppen/hover-rijen (`#F4F4F0`, `--color-bg-subtle`).
  - Grijs (`#CBCBCB`, `--color-border`) voor randen om kaarten, invoervelden en scheidingslijnen in tabellen.
  - Statuskleuren: succes (`#4E7A65`), waarschuwing (`#B58938`), gevaar (`#A64B4B`).
- Gebruik `'Plus Jakarta Sans'` voor koppen (`--font-heading`) en `'Inter'` voor platte tekst en tabellen (`--font-body`).
