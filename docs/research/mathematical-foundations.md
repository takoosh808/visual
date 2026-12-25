# Combining financial expressions and checking units

## What a combination means

In [Composing contracts, page 4](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/07/contracts-icfp.pdf#page=4), Peyton Jones, Eber and Seward describe financial contracts using small operations. The expression `one USD` pays the holder one dollar. The operation `scale` multiplies a contract’s payments by an observable value. The operation `give` exchanges the parties’ roles.

For an editable block example, start with “receive $1” and multiply by 12. Swapping roles changes “receive $12” to “pay $12.” Editing the multiplier to 5 changes the payment to $5 while preserving its direction. The expression describes an obligation. It says nothing about whether the payer has enough money to meet it.

## Which quantities fit together

[Microsoft’s F# units of measure reference](https://learn.microsoft.com/en-us/dotnet/fsharp/language-reference/units-of-measure) explains how the compiler checks units in arithmetic. A conversion factor can carry units of its own. The compiler checks that units cancel correctly, while the programmer supplies the numerical factor.

If editable blocks distinguish dollars from cents, adding 12 dollars directly to 5 cents mixes units. Multiplying 12 dollars by 100 cents per dollar gives 1,200 cents. Adding 5 cents then gives 1,205 cents. A factor of 10 cents per dollar would pass the same unit check and produce the wrong amount.

## What each check can establish

Contract composition explains how an edit changes who owes what. Unit checking explains whether the arithmetic combines compatible quantities. In the [transfer example](fintech.md), sending 1,900 cents from an account holding 1,800 cents has a clear direction and consistent units. The simulation’s spending rule still declines it.
