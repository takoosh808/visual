# Teaching an internal transfer

## What the courses cover

- [Northeastern's undergraduate fintech concentration](https://catalog.northeastern.edu/undergraduate/business/concentrations/fintech/) combines financial foundations with opportunities to develop skills in Python and R. This supports including Python among the options. It does not rank languages for beginners.

- [MIT Sloan’s spring 2020 FinTech syllabus](https://ocw.mit.edu/courses/15-s08-fintech-shaping-the-financial-world-spring-2020/pages/syllabus/) examines how technology changes financial products and customer interfaces. Payments are one of four sectors students explore.
- [Duke Engineering’s FinTech course catalog](https://masters.pratt.duke.edu/fintech/courses/) introduces Python, problem solving and testing in FinTech 510, including for students with little or no technical experience. FinTech 512 builds on those skills with topics including databases, security and deployment.

## Recommended beginner exercise

Use MIT’s focus on the customer experience to frame a question. What should each account holder see after a transfer? Follow Duke’s pairing of programming and testing by having students predict the result, implement one Python function and check both balances and the completed transfer history.

Use the [internal transfer simulation](fintech.md) to test the spending limit. After A sends $12 to B, A has $18 left. Starting from that same point in separate tests, sending 1,800 cents should succeed and sending 1,801 cents should leave both accounts and the history unchanged.

## Limits of the comparison

Northeastern describes undergraduate study. MIT and Duke describe graduate offerings. The catalogs support the choice of topic and skills, but provide no evidence that this sequence works best for undergraduate beginners. The one-institution setting and the rule against overdrafts come from the simulation. Keep the programming exercise optional.
