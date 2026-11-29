Když volám virtulání metody z konstruktoru, tak se mi může stát, že se zavolá metoda z potomka, který ještě není plně inicializovaný.


příklad:

chtěli bychom semínko nějaké semínko s nějakou kvalitou, z něho vyroste strom a pude mít jablka se stejnou kvalitou.

takže když vytvoříme strom, tak mu musíme předat kvalitu, ale on jí nepotřebuje

Delegování tvorby objektu:

"factory" předáme tomu stromu, který uděláme aby tvořil jablka, ale nezajímá ho jak to ta factory dělá,

je to Design pattern

--------

# Vlastnosti Properties:

to je př. get a set metoda v 

když máme value v setteru, tak je to jako klíčové slovo, jinak to není klíčové slovo (můžu si pojmenovat proměnnou value)

občas se děje, že se v nové verzi něco stane klíčovým slovem, ale v starém kódu to bylo jméno proměnné

můžeme použít zavináč

př:
```cs
public int @if = 12;
@if ++;

New @new = new New();
```

můžeme mít buď auto-implemented properties

```cs
public int MyProperty { get; set; }
```
nebo můžeme mít plně implementované properties

```cs
private int myVar;
public int MyProperty {
    get { return myVar; }
    set { myVar = value; }
}
```

od .NET 10 můžeme používat `field` v get a set bloku (někdy z minulého týdne)

```cs
public int MyProperty {
    get { return field; }
    set { field = value; }
}
```

Operátor šipičky `=>` můžeme použít když chceme zapsat krátké tělo metody

```cs
public int MyProperty => 42;

public int MyProperty {
    get => 42;
    set => myVar = value;
}
public int x => 42; // když zapomenu >, tak je to v konstruktoru vytvořený field x

```

když máme vlastnost (property), tak očekáváme, že se to děje rychle. Název by měl končit podstatným jménem.

když máme metodu, tak očekáváme, že to může trvat déle. První slovo by mělo být sloveso.


vlstnost by nikdy neměla mít žádné side efecty, jakože ještě by něco změnila 


pokud dědíme vlastnost, tak můžeme přepsat i jenom getter nebo setter

```cs
public class Base {
    public virtual int MyProperty { get; set; }
}
public class Derived : Base {
    public override int MyProperty {
        set { base.MyProperty = value * 2; } 
    }
}
```

ale pokud vlastnost nemá set, tak ho nemůžeme dodat v potomkovi

```cs
public class Base { 
    public virtual int MyProperty { get; } 
}
public class Derived : Base {
    public override int MyProperty { get; set; } // chyba
}
```

ale u interfaců můžeme přidat setter, i když tam v původním interface nebyl

```cs
public interface IMyInterface {
    int MyProperty { get; }
}
public class MyClass : IMyInterface {
    public int MyProperty { get; set; } // OK
}
```

---

# Životnost proměnných:

život proměnné začíná tam kde se deklaruje

pak má každá proměnná nějaké nejbližší složené závorky nad touto proměnnou

tam kde je ta závorka uzavřena, tak tam proměnná umře.

```cs
void f() {
    int a = 5;

    while ( ... ) {
        int b = 6;
    } // <- tohle neznamená, že tam končí while, ale že tam končí cyklus (b se vytváří a ničí v každé iteraci)
    int c = 7; // c může být vytvořeno na místě b, protože b už nežije
}
```

JIT to může optimalizovat, že to b deklaruje ještě před cyklem a pak to jenom přepíše v každé iteraci.

a zároveň může použít c na místo b, protože b už nežije.