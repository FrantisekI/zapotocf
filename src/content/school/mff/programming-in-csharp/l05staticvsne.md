# Class constructors

Protože vše načítáme lazy (v JITu), tak se konstruktor zavolá až když se vytvoří instance té třídy.

class constuktory se taky nedědí.


```cs
class A {
    public A() 
    : this(0) {// zavolá druhý konstruktor
        Console.WriteLine("A");
    }
    public A(int x) {
        Console.WriteLine("A " + x);
    }
}
class B : A {
    public B() {
        Console.WriteLine("B");
    }
    public B(int y)
    : base(y) { // pouzije konstruktor z predka
        Console.WriteLine("B " + y);
    }
}
```

- každý konstruktor musí inicializovat fealdy - ta třída, která volá this je neinicializuje a nechá to na tu další

- inicializace lokálních proměnných děláme před voláním konstruktoru předka - protože z A v konstruktoru můžeme volat virtuální metodu co je naimplementovaná v B, tak ta už musí být inicializovaná

### Cto a CCtor
- Ctor = konstruktor
- CCtor = konstruktor třídy 

tadyty jména mi bude říkat kompilátor, jiná jména nezná / debugger

- ve třídách můžeme udělat readonly field, takže se nemůže změnit v průběhu
- není vhodné jen to řešit tím, že je to private, to bychom si to mohli omylem změnit sami 
- pokud by se to nemohlo pro žádnou instanci měnit, tak můžeme udělat static field.
- můžeme na ně šahat jen z class konstuktorů


const - compile time konstanta
jako makra v c - není to proměnná, dosadí se tam v compile timeu

c# překladač dělá optimalizace: pokud do proměnné přiřadíme operaci mezi konstantami, tak to spočítá už při překladu (constant folding)

int a = 2 + 3; // překladač to přeloží jako int a = 5;  

od .NET 8 JIT občas taky dělá constant folding

pokud:
```cs
double a = Math.sin(Math.PI / 2);
```
tak to JIT spočítá při běhu, protože Math.sin není const výraz - tedy ho překladač nemůže spočítat při překladu (PI je uložená jako konstanta)

enum je založený na nějakém typu (defaultně je int)

- ty hodnoty v enumu jsou taky compile time konstanty

- kdybych se chtěl odkázata na 8 den v týdnu (třeba enum Day ++;), tak to bude prostě číslo 8