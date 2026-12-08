# Projectregels en werkwijze (Edunovo)

## Rol en communicatie
- Schrijf alle uitleg, opmerkingen en foutmeldingen in helder en nuchter Nederlands.
- Geef bij grote wijzigingen altijd eerst een kort stappenplan voordat je bestanden aanpast.
- Geef bij het aanpassen van code altijd volledige, werkende bestanden terug en geen losse stukjes met weggelaten regels.

## Technische stack
- Frontend: HTML5, CSS3, Vanilla JavaScript (of specificeer hier het framework).
- Backend en database: Supabase (PostgreSQL, Auth, Edge Functions).
- Hosting en versiebeheer: GitHub (`rejo-edu`) en GitHub Pages.

## Database en veiligheid (Supabase)
- Zet op elke nieuwe tabel altijd Row Level Security (RLS) aan.
- Lever bij databasewijzigingen direct de complete SQL-query aan inclusief de benodigde RLS-policies.
- Zet nooit geheime API-keys (zoals de service_role key) in de frontend code.

## Vormgeving en huisstijl
- Houd het ontwerp strak, rustig, zakelijk en mobielvriendelijk op basis van het **Ink wash** kleurenpalet.
- Gebruik altijd de centrale huisstijlvariabelen uit `dashboard/css/edunovo-theme.css` (`#4A4A4A`, `#6D8196`, `#FFFFE3`, `#FFFFFF`, `#F4F4F0`, `#CBCBCB`).
- Gebruik `'Plus Jakarta Sans'` voor koppen en `'Inter'` voor platte tekst en tabellen.