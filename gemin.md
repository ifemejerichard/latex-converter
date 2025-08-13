# Grading Rubric

### Question Four

a. Using Node analysis, determine the current through the `$3\Omega$` resistor in the circuit diagram 4(a) below.

*[Diagram description: A circuit diagram labeled Fig. 4(a). The circuit has a central node labeled $V_1$. From this node, there are three branches. The left branch contains a resistor labeled $5\Omega$ in series with a DC voltage source of $12 V$. The middle branch contains a resistor labeled $3\Omega$ with a current $I$ flowing downwards. The right branch contains a resistor labeled $5\Omega$ in series with a DC voltage source of $10 V$. There is a current source symbol labeled 'e' in the top wire connecting the left and right branches.]*

**Solution**

Applying KCL at node 1 and assuming the voltage at Node 1 is `$V_1$`

We have:
$$ \frac{V_1 - 12}{5} + \frac{V_1}{3} + \frac{V_1 - 10}{10} = 0 $$
*(Note: The calculation uses a $10\Omega$ resistor for the right branch, while the diagram shows a $5\Omega$ resistor.)*
(2 Marks)

$$ 6V_1 - 72 + 10V_1 + 3V_1 - 30 = 0 $$
(1 Mark)

$$ 19V_1 = 102 $$
$$ V_1 = 5.3684 \, \text{V} $$
(1 Mark)

Hence the current through the `$3\Omega$` resistor is
$$ I = \frac{V_1}{3} = \frac{5.3684}{3} = 1.7895 \, \text{A} $$
(1 Mark)

b. A constant current of `$5 \, \text{A}$` for a period of `$4 \, \text{hours}$` is required to charge an automotive battery. If the terminal voltage is `$30 + t/3 \, \text{Volts}$`, where `$t$` is in hours. Find:

(i) How much charge is transported as a result of the charging in seconds?

**Solution**

Given:
- Constant Current (`$i$`) = `$5 \, \text{A}$`
- Time (`$t$`) = `$4 \, \text{hours}$`

Hence
$$ i = \frac{dq}{dt} $$
(1 Mark)

Thus
$$ dq = i \, dt $$
Charge (`$Q$`) = `$i \times t$`
$$ Q = 5 \, \text{A} \times 4 \, \text{hours} = 20 \, \text{Ampere hours} $$
(1 Mark)

To convert the charge to seconds we multiply the charge by `$3600 \, \text{seconds}$`
Hence
$$ Q = 20 \times 3600 = 72,000 \, \text{A} \cdot \text{s} = 72,000 \, \text{coulombs} $$
(1 Mark)
$$ Q = 72 \, \text{kC} $$
(2 Marks)

(ii) How much energy is expended in kilojoules?

**Solution**

Recall that Energy or Energy consumed is given by
$$ \text{Energy consumed } (E) = V \times I \times t $$
(1 Mark)

Given:
- Terminal Voltage (`$V$`) = `$30 + t/3$`
- Time (`$t$`) = `$4 \, \text{hours} = 4 \times 3600 = 14,400 \, \text{seconds}$`
- Constant Current (`$I$`) = `$5 \, \text{A}$`

Hence
$$ \text{Energy consumed } (E) = (30 + t/3) \times I \times t $$
(1 Mark)

Since the voltage varies with time, we need to integrate over the entire charging duration:
Therefore,
$$ \text{Energy consumed } (E) = \int_{0}^{4} (30 + t/3) \times I \, dt $$
Solving the integral, we get
$$ \text{Energy consumed } (E) = I \times [30t + \frac{t^2}{3}]_0^4 $$
$$ = I \times [30(4) + \frac{4^2}{3}] - [0] $$
(1 Mark)
$$ = 5 \times 14,400 \times [120 + 16/3] $$
$$ = 72,000 \times [100 \frac{16}{3}] $$
(1 Mark)
$$ = 1,104,000 \, \text{joules} = 1104 \, \text{kJ} $$
(1 Mark)

(iii) How much does the charging cost? (Assuming electricity cost = `$\text{N}30/\text{kWh}$`?)

**Solution**

The cost for the Energy consumed is given by
$$ \text{Cost} = \text{Energy consumed } (E) \times \text{Cost per kWh} $$
(1 Mark)
$$ = \frac{1104000}{14400} \times 30 \, \text{per kWh} $$
(1 Mark)
$$ = 76.67 \times \text{N}30 \, \text{per kWh} $$
(1 Mark)