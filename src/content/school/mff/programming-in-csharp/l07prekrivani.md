Když uděláme funkci ve třídě, tak ta překryje funkci ve třídě rodiče.

- dostaneme warning, že překrýváme metodu (bez override nebo new)

proč to není error?
- když bychom si naimplementovali metodu v synovské třídě, ale pak bychom změnili rodičovskou třídu a přidali tam metodu se stejným názvem, tak by nám to přestalo fungovat.


Virtuální metody:
- metody s klíčovým slovem virtual vytváří novou metodu
- metody s klíčovým slovem override přepisují metodu rodiče v tabulce virtuálních metod (žádnou metodu netvoří)

Inlinování metod:
- JIT může nahradit volání metody přímo jejím kódem
- funguje to jen pro netriviální metody


JIT kompiluje s různou úrovní optimalizace.

- když se volá tir1, tak si dělám statistiky jak se ta funkce chová a pak podle nich kompiluji optimalizovanou verzi tir2


### Jak to vypadá v Javě:

všechny metody jsou virtuální - jde je překrýt, ale taky slib, že je možné to rozšířit a nerozbije se to celé - to v praxi úplně nefunguje

---

většinou metody potřebují vědět, jak je nějaká metoda implementovaná, ne vše můžeme předávat kontraktem - proto je dobrá mít defaultně nevirtuální metody

můžu napsat `sealed` - třída se nedá překrýt - je to list ve stromu implementací (někdy v programu nedává smysl, aby se nějaká třída překrývala)

Můžeme devirtualizovat metodu - zlepší se výkon, protože JIT ví, jaká metoda se volá a zase nedává smysl je překrývat.

/////
jak probíhá volání volání virtuální metody:
```cs
class A {
    public virtual void foo() {
        Console.WriteLine("A.foo");
    }
}
class B : A, I1 {
    public override void foo() {
        Console.WriteLine("B.foo");
    }
    public void m1() {
        Console.WriteLine("B.m1");
    }
}
A a = new B();
a.foo(); // vypíše B.foo
```

víme, že a je typu A, tak se podívá do tabulky virtuálních metod třídy A, najde tam metodu foo a zjistí její index (0). Pak přejde do B a tam najde metodu foo na stejném indexu (0) a zavolá ji.

`I1 i = new B();`
i.m1(); // zavolá B.m1

v tabulce interfaců I1 je metoda m1 na indexu 0 a tam má B odkaz na svoji implementaci.

```cs
interface I1 {
    void m1();
}
class C : B{
    public override void foo() {
        Console.WriteLine("C.foo");
    }
}
```

I1 i = new C();

C má v interfacové tabulce I1 na indexu 0 odkaz na B.m1, protože C nemá svoji implementaci m1.

////////


abstract class/method VS interface

| Feature                  | Abstract Class/Method | Interface |
|--------------------------|-----------------------|-----------|
| Vyplnění kontraktu       | Ano                   | Ano       |
| Musí být kontrakt veřejná| Nemusí                | Ano       |
| Slib rozšířitelnosti     | Ano/můžeme opt out    | Ne - musíme explicitně říct, že zase naplňujeme Interface |
| Můžeme tam ukládat data  | Ano                   | Ne - pouze konstanty/property |
| Vícenásobná dědičnost    | Ne                    | Ano       |



Base.funkce - volá implementaci z třídy rodiče (pouze o jednu úroveň výš)

