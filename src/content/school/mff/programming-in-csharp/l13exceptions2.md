Výjimky můžu chytit v `catch` bloku, a můžeme ji vyhodit znovu, je možnost ho vyhodit ve stejném tvaru, nebo můžeme vyhodit novou výjimku, aby hackeři nevěděli o celé volací struktuře


když nechci myslet na to, že bych měl zavřít soubor, můžu použít `using` blok

```csharp
using (var file = File.Open("file.txt", FileMode.Open)) // using je pro jeden řádek pod ním, kdybychom tu napsali ; tak se to rovnou zavře
using (var reader = new StreamReader(file)) 
{
    var content = reader.ReadToEnd();
    Console.WriteLine(content);
}
```

ten středník, nebo ta uzavírací závorka na konci `using` bloku dělá "dispose".



pozor `using` je v C# hodně overloadovaný

### Kdy je OK zachytávat výjimku

- když je očekávaný stav, že to může selhat

- př. int.Parse 

je důležité zachytit pouze konkrétní výjimky, ne obecné `Exception` - protože tím můžeme zakrýt chyby, které jsme nečekali

