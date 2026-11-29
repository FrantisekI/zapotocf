## Tracking refference:

- předává se klicovym slovem `ref`

```cs
void Inc(ref int value)
{
    value++;
}
int a = 5;
Inc(ref a);
Console.WriteLine(a); // Vypíše 6
```

Ukázalo se, že pokud se předává hodnota referencí automaticky (jako předat Inc(a)), tak pak programátoři si občas nevšimnou, že hodnota může být změněna. Proto se v C# musí explicitně uvést, že se předává reference.

```cs
class C
{
    public int d = 7;
}

void IncRef(ref C C2)
{
    C2.d = 9;
}
```
dělá 2 dereference: nejdříve dereferencuje C2 na objekt C, pak dereferencuje d na hodnotu.

(třída je referenčního typu)

### Proč předávat hodnotu referencí?

př:

```cs
bool TryParse(string s, out int result)
{
    // pokusí se převést s na int
    // pokud se to povede, nastaví result a vrátí true
    // jinak vrátí false
}
```

Problém, že překladač C# nám nedovolí použít neinicalizovanou proměnnou, ale když předáváme hodnotu referencí, tak předpokládá, že už je předaný objekt inicializovaný. Tedy, předáváme se reference na proměnnou, tak už musí být inicializovaná.

```cs
int number = 0; //to tu mít nechceme
if (TryParse("123", ref number))
{
    Console.WriteLine(number); // Vypíše 123
}
```

Přidali jinou možnost předávání referencí pomocí klíčového slova `out`, to značí, že proměnná nemusí být inicializovaná před předáním.

Zároveň to funkce nepředpokládá a musí proměnnou inicializovat před návratem, př try parse, musí i nastavit př 0 když selže.

```cs
if (int.TryParse("123", out int number))
{
    Console.WriteLine(number); // Vypíše 123
}
```

`out int number` definuje proměnnou number těsně před zavoláním if()

`_` v C# 7.0 a novějších  dělá dočasnou - říkáme, že ji budeme chtít zahodit.

kvůli zpětné kopatibilitě, tak pokud do `_` přiřadíme hodnotu, tak se tahle feature vypne a `_` se chová jako normální proměnná.

```cs
int.TryParse("123", out _); // hodnota je zahozena
```

Občas mě u funkce zajímají jen její side effecty - můžu nechtít její návratovou hodnotu, ale pokud by třeba vracela otevřený soubor, který by bylo potřeba zavřít, tak by to byl problém. Proto v C# 7.0 a novějších můžu použít `_` i pro návratovou hodnotu funkce.

```cs
TextReader GetValues(out int a, out int b)
{
    a = 1;
    b = 2;
    returnw new StringReader("data"); 
}
_ = GetValues(out _, out int b);
```


V herních enginech, kde by nám vadilo časté garbage kolektování, tak se používají velké struktury a ne referenční typy

proto existuje i `in` pro předávání hodnoty jako reference, ale jen pro čtení - je to efektivnější než předávání celé struktury.

```cs
void Print(in C c)
{
    Console.WriteLine(c.d);
}
```

dnes lze použít `ref` i mimo parametry funkcí, např pro lokální proměnné.

```cs
int a = 5;
ref int b = ref a; // b je reference na a
b++;
Console.WriteLine(a); // Vypíše 6
```

existuje i `ref readonly`, liší se to od `in` jen trošku.



----

Interface nedědí od objektu, ale pokud se na třídu koukáme přes interface, tak stejně můžeme volat metody objektu.

Protože, od interface nemůže být instance, tak to co je v tom interface, musí být implementováno v třídě, takže to (možná tranzitivně) dědí od objektu.

Skrytý parametr this u struktur je předáván jako reference, aby se změny ve funkci opravdu projevily na původní struktuře.

Struktury od sebe nemůžou dědit - že by třeba přidávala nějakou další proměnnou.

To by pak znamenalo, že na suna se dá koukat brýlemi otce, takže bychom museli syna nějak komprimovat nebo něco.


**někdy před 15:20 ježek řekl něco do materialistickém c++**


Proč Struktura nemůže naplňovat interface:

Interface je pro třídy, takže mají schovaný referenční parametr this, což struktury nemají - ty mají tracking referenci na hodnotu.

Nakonec to jde, ale předává se to referencí.

```cs
interface I
{
    void M();
}
struct S : I
{
    public void M() { Console.WriteLine("Ahoj"); }
}

S s = new S();
I i = s; // předává se referencí v i bude ref s
s.M(); // Vypíše Ahoj
```

Děje se tam nějaký boxing