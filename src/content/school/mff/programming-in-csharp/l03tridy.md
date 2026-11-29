nullable jde definovat i pomoci

```csharp
Nullable<int> a = new Nullable<int>(5);

console.WriteLine(a.HasValue); // true
console.WriteLine(a.Value); // 5
Console.WriteLine((int)a); // 5
```

co se deje obecne s nullable typy (nullable muzou byt i moje custom typy)

```csharp
X? x = null; // X je struct
```
ale to jde asi az od C# 8

```csharp
class A {
    ...
}

A a = new A();
// nebo
A a = null; // tohle jde
```

- driv vsechny custom typy byly nullable


- kdyz mame nullable typ, tak musime resit 2 pripady - kdyz je hodnota a kdyz neni

od C# 8 je defalutne vsechny reference typy nullable, ale jde zapnout fetura nullable reference types - to pak uz bez ? neni nullable

ta featura je v recodexu zapnuta

CLR (Common Language Runtime) je behove prostredi pro .NET aplikace (C#, F#, VB.NET, ...) 

- to by vyhazovalo null reference exception

(Console.WriteLine automaticky nevola .ToString() pokud je to co chci vypsat null)

kdyz se ma vytvorit nova instance typu, to nejprve naalokuje pamet na gc halde - tam jsou same nuly tedy, tam v nejakou chvili je null, takze to, ze reference odkazuje na null je jen warning (muzeme zapnout that warnings as errors)

Sprostarna: muzeme zdelit informaci o tom, ze tam opravdu neni null pomoci `!` operatoru (kdyz si jsem opravdu jisty, ze v nejake nullable promenne null byt nemuze)


Rozdil python, c#:

v pythonu je duck typing - ze muzeme pouzivat nejake typy ktere maji nejake metody co pozadujeme, tak to staci a nemusi to byt ta konretni trida

- to jde diky tomu, tomu, ze vsechno zjistujeme az za behu

v c# muzeme delat kontrakty (interface trida) to udela, ze se slibi, ze takoveto metody tam budou

```csharp
interface IAnimal { // to I je konvence
    void Speak(int volume); 
    int Legs { get; }
}
```
v Interfacu je vse public (abstract) - dneska to je mozne udelat i private, ale to pouzivat nebudeme -> jde pred to i napsat public - to je doporuceno, aby to bylo prehlednejsi

```csharp
class Dog : IAnimal { // implementujeme interface
    public void Speak(int volume) {
        Console.WriteLine("Haf! " + volume);
    }

    //public int Legs { get { return 4; } }
}
```
dokud neni implementovana cela interface, tak to nepujde zkompilovat

az to naimplementujeme, tak muzeme priradit do promenne typu interface IAnimal

- predek tridy se pise taky za : jako prvni, za nim pak oddelene carkou interface

O kazdem interfacu (mozna i tride) si o kazde metode pamatuji jeji jmeno a vsechny ty typy parametru a navratovy typ

`int m1(int, int)` a ta Interface Method Table bude mit na 0 adrese metodu 0, na 1 adrese metodu 1, ...

kdyz si v potomkovy naimplementujeme metodu co uz byla v rodici, tak se to prepisuje v te tabulce rika se tomu member hiding

```csharp
class Puppy : Dog {
    public new void Speak(int volume) { // new znamena, ze to je member hiding
        Console.WriteLine("haf haf! " + volume);
    }
}
```
- aby to nehazelo warning, tak tam musi byt new - tim rikam, ze vim, ze to prepisuju


kdyz si udelam Interface, tak uz muzu rovnout pracovat s tim, ze bych mel to uz naimplementovane a kdyz najdu, ze to jeste neco potrebuje, tak to jen doplnim do interface.

- trida ma pouze jednoho predka (kdyz nespecifikujeme, tak je to object), ale muze implementovat vice interfacu

- interface muze zdedit jiny interface


---
---

# CV:
kdyz class dedi od jine class a implementuje nově nějakou funkci, tak pokud ji přetypujeme, tak můžeme zavolat i tu starou funkci

```csharp
interface I {
    void Foo();
}

class A : I {
    public void Foo() {
        Console.WriteLine("A.Foo");
    }
}

class B : A {
    public new void Foo() {
        Console.WriteLine("B.Foo");
    }
}

B b = new B();
b.Foo(); // B.Foo
((A)b).Foo(); // A.Foo
```

v tabulce metod je ulozena adresa na metodu.

když je tam funkce od interfacu, do odkazu na metodu bude odkaz zpátky do té samé třídy - na metodu, která metodu implementuje.


```
tabulka metod pro B:
0: public void A.Foo()
1: public void B.Foo()

---interface I---
2: public void I.Foo() -> A.Foo
```

```csharp
I i = b; // i ukazuje na instanci B
i.Foo(); // A.Foo
```

to nejprve odkáže na instanci, tam se podívá, jakého je typu (B), pak se podívá do tabulky metod pro B, najde tam metodu I.Foo, která ukazuje na A.Foo, a ta ukazuje na binárku A.Foo, která se provede.

enum je jako classa, vypiseme jake hodnoty muze nabyvat, je to reprezentovane jako int

```csharp
enum DayOfWeek {
    Monday = 0,
    Tuesday = 1,
    Wednesday = 2,
    Thursday = 3,
    Friday = 4,
    Saturday = 5,
    Sunday = 6,
}

enum E1 = { A = 0, B, C, D = 15, E, F, G=0, H}; //upozorneni na to, ze hodnota A a G jsou stejne, postupne ty dalsi pismenka jsou vzdy o 1 vetsi nez ty predchozi
```
