```cs
T[] p1,p2;
int[] p = new int[3]; //alokace na heapu
```

v poli jsou vždy **proměnné** typu T

můžeme definovat, jak bude pole inicializováno

```cs
int[] p = default(int[]); //p je null
```

*14:24 takzvaných ehh*

Každé pole dědí od System.Array.

instanční metody počítají s tím, které předpokládají, že tam bude něco typu object

to je nevhodne, pokud máme pole intů - musí je zaboxovat

Staticke metody jsou genericke a pracují s T (i pro hodnotové typy)

mimochodem délka pole je konstantní - list je dynamický

Existují různé způsoby inicializace polí

```cs
int[] p = new int[3]; //p je pole 3 nul
int[] p = new int[] {1,2,3}; //p je pole 3 prvků 1,2,3
int[] p = {1,2,3}; //p je pole 3 prvků 1,2,3


int[] p = [1,2,3]; // inicializátor kolekce (ne vždy to dělá to samé co ty předchozí)
```

více dimenzionální pole

můžu alokovat postupně:

```cs
int[][][] matrix3D = new int[2][][]; //alokace první dimenze
matrix3D[0] = new int[3][]; //alokace druhé dimenze
matrix3D[0][0] = new int[4]; //alokace třetí dimenze
matrix3D[0][0][0] = 15; //alokace třetí dimenze

...

matrix3D[1] = new int[2][];
matrix3D[1][0] = new int[5];
matrix3D[1][1] = new int[6];
```

ale to má paměťové overheady - ukládá si reference na další pole

můžu používat c-style pole:

```cs
int[,,] matrix3D = new int[2,3,4]; //alokace 3D pole
matrix3D[0,0,0] = 15;
```

Protože chce .NET podporovat i jiné jazyky (i Visual Basic), který podporuje pole indexovaná od libovolného čísla třeba od -5 do 7

```vb
Dim arr As Array = Array.CreateInstance(GetType(Integer), New Integer() {10}, New Integer() {-5})
```

takže se tu udělalo tak, že n-dymenzionální pole může mít různé dolní hranice a pole ve VB je n-dymenzionální pole s dolní hranicí kde n je 1.


C# kontroluje, aby se nepřekročil index pole - to je drahé

takže když dělám hodně operací s poli, třeba ve forloopu když iteruje do array.length, tak JIT dělá optimalizace, že i nikdy nebude mimo hranice pole.

Nedoporučuje se tedy ukládat délku pole do lokální proměnné a používat ji v cyklu, protože to brání optimalizaci.

```cs
int[] p = new int[1000];
for (int i = 0; i < p.Length; i++) //lepší pro JIT optimalizace
{
    p[i] = i;
}   
```


Bezparametrický konstruktor u třídy nic nezapisuje do proměnných 

Kvůli tomu dříve bylo zakázáno používat

```cs
struct S
{
    int x = 4;

    public S() {} //chyba: 4 by byla nezapsaná
}
```

Přidalo se, je tam druhý bezparametrický konstruktor, který inicializuje všechny proměnné na jejich defaultní hodnoty.

když se volá bezparametrický konstruktor implicitně, tak se tam defaultní hodnoty nedosadí, když se volá explicitně, tak se dosadí.

```cs
struct S
{
    int x = 4;

    public S() {} //OK: implicitní volání S s default hodnotami
}
S s1 = new S(); //x bude 4
S s2; //x bude 0
S s3 = default(S); //x bude 0 - to je to samé, jako u s2
```

když inicializujeme pole v C#, tak se nevytváří instance prvků.

#### Příkaz goto

je to kontroverzní příkaz, většinou to není moc přehledné

když někam do kódu napíšu `identifikátor:`, tak tam pak můžu skočit příkazem `goto identifikátor;`

nemůžu skákat z a do funkcí a skok jen ze složených závorek ven

hodí se to třeba když mám několik vnořených cyklů a chci z nich ven tak break by vyskočil jen z jednoho

tak se dá label za cyklu

nebo třeba stavový automat

nebo ve switch case gotocase