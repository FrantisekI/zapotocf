## jak to vypada v cpp

Make skompiluje cpp soubory do executable ve window jsou to .obj soubory

linker pak ty .obj soubory spojí do jednoho .exe

pro jinou (třeba x64) platformu se musí přeložit znovu


pro každou platformu by se muselo přeložit znovu

Apple to vyřešil:

udělali fat binary - jeden soubor, který obsahuje kód pro více platforem (obsahuje více skompilovaných verzí a při běhu se vybere ta správná)


## Jak to řeší C#:

má zdrojáky (.cs soubory, .csproj projektový soubor)

- .NET build system (MSBuild) přeloží zdrojáky do mezikódu (C# překladač) vygeneruje 1 spustitelný soubor (CIL - Common Intermediate Language)
říká se tomu assembly (má to příponu .dll, ale windows to neumí spustit)

jaký je rozdíl mezi .dll pro JIT A pro windows?

- záleží na entry pointu 

- celá struktura kódu je uložená v metadatech uvnitř assembly
    - když chceme zavolat metodu, tak při jejím volání bude specifikováno "jméno metody"

CLR - Common Language Runtime - běhové prostředí, které načte CIL kód

pak se to kompiluje do nativního kódu (JIT - Just In Time compiler) při spuštění aplikace

a ten tam ještě přidá standardní knihovny

můžeme mít více projektů v jednom řešení (solution)

- z jiného .csproj vygeneruje jiný soubor assembly 


-> můžeme různé části aplikace psát v různých jazycích (C#, F#, VB.NET) a všechny se přeloží do CIL a pak se spustí v CLR

optimalizace musí dělat až CIL, protože úzce souvisí s konečnou platformou. ale vlastně se skoro žádné optimalizace nedělají - protože se to kompiluje až při běhu programu, tak to nemůže běžet moc dlouho

- JIT to kompiluje po funkcích - nejprve se vygeneruje main, až se zavolá nějaká funkce, tak se ta funkce přeloží do nativního kódu a pak se zavolá (na příště už je přeložená) *(až se zavře aplikace, tak se to všechno zahodí)*

* dnes C# umí i ahead-of-time kompilaci (AOT) - přeloží se to celé předem do nativního kódu - když potřebujeme, aby to běželo rychleji. 

* zase to musíme pro každou platformu přeložit zvlášť - jsme zase u předchozího problému.
* takže AOT může používat chytřejší optimalizace - bude to pak podobně rychlé jako C++ programy
* ne všechy funkce .NET tam fungují

* kromě .dll souboru to ještě vyrobí .exe soubor, který spustí CLR a načte tu .dll

* můžeme používat příkaz dotnet pro spouštění .NET aplikací - místo toho .exe souboru ($ dotnet soubor.dll) (pro win i linux)

### Ildasm - nástroj, který umí prohlížet CIL kód v assembly

* je tam nějaké UI, můžeme si prohlížet třídy, metody, vlastnosti atd.
* taky i ten kód v CIL

nástroj ILSpy - umí dekompilovat CIL kód zpátky do C# kódu - přibližně o vygeneruje c# kód, který by se do tohohle mohl přeložit

- je tam i soubour .pdb což jsou informace pro debuger, ale pro běh aplikace to není potřeba - to ILSpy používá pro lepší dekompilaci (jména proměnných atd.)

# Dědičnost:

dědí se:

#### instanční
- metody
- vlastnosti (fealdy)

CIL kód si pamatuje tu metodu pouze jednou, a ví že další třída ji dědí

=> do proměnné typu A můžeme přiřadit instanci třídy B (pokud B dědí z A)


pro každou instanční metodu je implicitní parametr this.

** pokud A má metodu M a B ji přepíše, tak když zavoláme M na instanci B, tak v this bude B 

#### statické
- metody
- vlastnosti (fealdy)

dědí se odkaz na field. 

abstraktní class - zakazuje vytvoření instance té třídy (ale když od ní zdědíme, tak už to možné je)

dědičnost vs interface:

v c#: každá třída má právě jednoho předka (pokud nespecifikujeme, tak je to object - ten předka nemá)

- můžeme udělat:

```csharp
object o = new B();
object o2 = "ahoj";
object o3 = 42; ////////TO je příšerný
```
- můžeme dělat python

- nedědí se konstruktory

- aby když B dědí z A, tak aby se nemuseli dávat ty parametry z konstruktoru A do konstruktoru B - byl by v tom bordel, tak se to nedělá

můžeme zavolat konstruktor předka pomocí base(...)

- když nic neřekneme, tak se zavolá bezparametrický konstruktor předka (pokud ho nemá, tak to je chyba)

* konstruktor se přeloží do metody .ctor - tak se nemůže jmenovat metoda protože začíná tečkou




---

is operátor:

a is B je jestli do proměnné a můžeme přiřadit instanci třídy B (tedy jestli a je typu B nebo nějakého potomka B)