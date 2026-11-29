# Ref structury

je to value type

ref značí, že tam můžou být ref fieldy.

nemůžeme je používat jen tam kde bychom mohli použít ref proměnnou - nemůžu je dát do něčeho co by mohlo žít potom co skončí tahle {}

`scoped`: takovou proměnnou nemůžu vracet.

`Span<T>` struktura udělaná z: private ref T, public this[int index]

můžeme se na span koukat jako na pole.

a má Public read only .Length


ReadOnlySpan<T> zase vrací T ale read only referenci.

dává nám to jednotný pohled na Pole like typy.


můžeme dělat stack allock, ale pozor na stack overflow, see kterým spadne celý program


# collection initilizer 

Span(int) a= [1, 4, 7]

říkám c# že má ty věci nějak vytvořit jak uzná za vhdoné - optimálně.

List<int> l = new List{1, 2}

to říká, že se zavolá initilizuje list a pak zavolá l.add 1 a l.add 2

je to compile time ducktiping, přidá tam cokoliv na co jde zavolat list.add

tohle třeba budou dělat ty závorky z collection initilizeru

když se ví, že proměnná neopouští složené závorky, tak se použije stack allock,

pokud opouští, tak se to naalokuje na GChaldě


*14:58 máchání rukami*

## pattern matching:

```cs
if (
a is [<2, >1, .. int[] retArray, int x]){
    neco delat s x a restArray
}
```

to namarchujenvšechno co má.v 1. něco menšího, než 2 ard.

můžu dál (v ifu) používat ty proměnné.


# Co s chybou:

buď vyhodím výjimku která se šíří přes všechny funkce. 

něco můžu nějak vrátit něco, že se něco napadlo, třeba vrátit null 

neumím říct, co se pokazilo/můžu vracet nějaký objekt co vrací i popis chyby

*c++ je materiální vulgarismus*












