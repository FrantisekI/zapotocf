## jak funguje Python

proměnné v pythonu - proměnné nemusím deklarovat

je to pointer na oběkt ve kterém je uložena hodnota

-> můžeme přepsat string na int a nevadí to

pak je zajímavé, že nevím jestli př concatenuji string nebo sčítám inty

rozhoduje se to za runtimu

## V C++ 

deklaruji s typem a ukládá se přímo do proměnné

snadněji se to kompiluje

v C a C++ je třída a struct to samé akorát je defalutně public nebo private

když chci ref*erencovat* věc uvnitř třídy odkážu se na začátek třídy a potom přičtu offset proměnné

proměnná může být taky typu pointer

na haldě se dá ručně alokovat pomocí new nebo malloc

## C#

- na rozdíl do cpp a pythonu c# nemá běhové prostředí nebo standardní knihovnu
- k tomu slouží .NET 
- v .NET se dá pouštět i jiné programovací jazyky - visual basic .NET, F# - funkcionální jazyk

### Typy proměnných v C#

- Pointer (Ty bychom spíš neměli používat - ztratí to to kouzlo C#)

pak buď hodnotové typy nebo referenční typy

```csharp
class C {
    public int c;
}
struct S {
    public int s;
}
void Main(){
    C c1; // tohle naalokuje místo v paměti, ale ještě tam nebude nic uloženo (je to uloženo jako reference)
    int a = 7; // je to uloženo hodnotou
    S s1; // Struct se ukládá jako hodnota
}
```
když už pak předáváme proměnnou, tak už je rozhodnuto jestli to bude hodnotou nebo referenci to je určeno podle typu proměnné

string je v C# třída System.String

Halda je dealokovaná pomocí garbage collectoru

když chci naalokovat na haldě, tak použiju new, ale je to "chytré", takže to dělá nejlepší nový objekt pro daný typ - záleží hlavně na tom jestli je referenční nebo hodnotový typ

new na struct nealokuje na haldě, ale prostě na cílovém místě použije konstruktor

Record - to se dá psát před třídu nebo struct vytvoří si to ještě jednu instanci třídy navíc