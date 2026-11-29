casting attributes - v libovone assembly (cil kodu) trida

vyctove typy muzou mit i jinou hodnotu

## Kde sehnat knihovnu:

buď to může být jeden jiný soubor (.dll) který budeme importovat


nebo to můžeme vytvořit "zip" - nuget package .ngpckg

- můžeme importovat přímo ve visual studiu pomocí UI - je tam spoustu verzí

jak zjistit, jak dlouho trva jaka instrukce - máme system.stopwatch

můžeme nastavit JIT, aby neoptimalizoval/hodně optimalizoval, tradujeme rychlost kompilace za rychlost výkonu

pokud nějakou funkci pustíme hodně krát, tak pak v jiném vlákně zkompilujeme zoptimalizovanou verzi a pak ji tam nahrajeme

můžeme pustit nějaký framework který bude testovat jak rychle něco běží - exportuje to do .md ...

jit může dělat optimalizace, že pokud voláme funkci, tak už tam může dosadit to jak se ta funkce bude chovat při konkrétních parametrech

override: můžeme změnit implementaci virtual metody.

můžeme zavolat call virt - zavolá tu původní metodu.

jak se ukládají virt. metody, aby je šlo rychle hledat:

Každá třída má svojí tabulku metod.

JIT na to místo kde se volá, dá za compile time tu správnou adresu/ tabulku virtuálních metod - volání je skoro stejně rychlé (jen trochu přístupů do paměti)

```cs
class animal {
    public virtual void makeSound() {
        Console.WriteLine("some sound");
    }
}
class Mammal : animal {
    public new virtual void makeSound() {
        Console.WriteLine("mammal sound");
    }
}
class Dog : Mammal {
    public override void makeSound() {
        Console.WriteLine("bark");
    }
}
class Beagle : Dog {
    public override void makeSound() {
        Console.WriteLine("beagle bark");
    }
}
```

proměnná dog instance typu beagle

dog.makeSound(); 

- za překladu se vybere metoda makeSound() z třídy Dog - protože dog je typu Dog

Mammal má .makeSound() jako new virtual - takže 

Mammal m = new Beagle();

m.makeSound();
zavolá metodu od animal