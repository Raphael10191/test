

from django .db import migrations ,models 
import django .db .models .deletion 

class Migration (migrations .Migration ):

    initial =True 

    dependencies =[
    ]

    operations =[
    migrations .CreateModel (
    name ='Country',
    fields =[
    ('id',models .BigAutoField (auto_created =True ,primary_key =True ,serialize =False ,verbose_name ='ID')),
    ('name',models .CharField (max_length =100 ,unique =True )),
    ],
    ),
    migrations .CreateModel (
    name ='Listing',
    fields =[
    ('id',models .BigAutoField (auto_created =True ,primary_key =True ,serialize =False ,verbose_name ='ID')),
    ('title',models .CharField (max_length =255 )),
    ('description',models .TextField (blank =True )),
    ('address',models .CharField (max_length =255 )),
    ('city',models .CharField (max_length =100 )),
    ('price_per_night',models .DecimalField (decimal_places =2 ,max_digits =10 )),
    ('max_guests',models .PositiveIntegerField ()),
    ('property_type',models .CharField (default ='Apartment',max_length =50 )),
    ('rating',models .FloatField (default =0.0 )),
    ('created_at',models .DateTimeField (auto_now_add =True )),
    ('updated_at',models .DateTimeField (auto_now =True )),
    ('country',models .ForeignKey (on_delete =django .db .models .deletion .PROTECT ,related_name ='listings',to ='listings.country')),
    ],
    ),
    migrations .CreateModel (
    name ='ListingImage',
    fields =[
    ('id',models .BigAutoField (auto_created =True ,primary_key =True ,serialize =False ,verbose_name ='ID')),
    ('image',models .URLField ()),
    ('listing',models .ForeignKey (on_delete =django .db .models .deletion .CASCADE ,related_name ='images',to ='listings.listing')),
    ],
    ),
    migrations .CreateModel (
    name ='Availability',
    fields =[
    ('id',models .BigAutoField (auto_created =True ,primary_key =True ,serialize =False ,verbose_name ='ID')),
    ('start_date',models .DateField ()),
    ('end_date',models .DateField ()),
    ('is_available',models .BooleanField (default =True )),
    ('listing',models .ForeignKey (on_delete =django .db .models .deletion .CASCADE ,related_name ='availabilities',to ='listings.listing')),
    ],
    options ={
    'verbose_name_plural':'Availabilities',
    },
    ),
    ]
